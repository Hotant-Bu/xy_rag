import { useEffect, useRef, useState } from 'react'
import { ScanSearch, Loader2 } from 'lucide-react'
import { FALLBACK_ID2LABEL } from './layout-analyze/labels'
import { detectFileKind } from './layout-analyze/fileTypes'
import { fetchModelInfo, inferPages } from './layout-analyze/api'
import { toErrorMessage } from './layout-analyze/errors'
import { openPdf, rasterizePdf } from './layout-analyze/pdf'
import { rasterizeDocxPages, renderDocxTo } from './layout-analyze/docx'
import { FileChip, UploadZone } from './layout-analyze/UploadZone'
import { PreviewPane } from './layout-analyze/PreviewPane'
import { ResultPane } from './layout-analyze/ResultPane'
import { Button } from '../components/ui/Button'

/**
 * 版面分析页：上传 → 本地预览 → 栅格化 → 批量 POST /inference → 展示结果。
 *
 * 核心流程（点击"开始识别"）：
 *   image  → 原图直接作为一页上传
 *   pdf    → pdf.js 逐页 2x 栅格化为 PNG
 *   docx   → docx-preview 渲染的 DOM 逐页 html-to-image 截图
 * 所有页放在一个 multipart 请求里，响应下标与页序对齐。
 * 推理后端为独立的 D-FINE 服务（默认 8081），经 /la-api 代理访问。
 */
function LayoutAnalyzePage() {
  const [file, setFile] = useState(null)
  const [kind, setKind] = useState('image')
  const [stage, setStage] = useState('idle') // idle | previewing | ready | working | done | error
  const [progress, setProgress] = useState('')
  const [error, setError] = useState(null)

  // 模型元信息（类别名、设备），启动时拉取，失败用内置表
  const [id2label, setId2label] = useState(FALLBACK_ID2LABEL)
  const [device, setDevice] = useState('')

  // 中间产物
  const [pdfDoc, setPdfDoc] = useState(null)
  const docxContainerRef = useRef(null)
  const [rasterPages, setRasterPages] = useState([])
  const [results, setResults] = useState([])
  const [threshold, setThreshold] = useState(0)
  // 右栏选中的检测框（点击框 → 左栏联动高亮）
  const [selected, setSelected] = useState(null)

  // 启动时拉模型信息（类别表），服务没起来也不影响上传
  useEffect(() => {
    fetchModelInfo().then((info) => {
      if (info) {
        setId2label(info.id2label)
        setDevice(info.device)
      }
    })
  }, [])

  /** 选择文件：建预览所需的句柄/DOM，Word 此时就把 DOM 渲染好 */
  const handleFile = async (f) => {
    setFile(f)
    setError(null)
    setResults([])
    setRasterPages([])
    setSelected(null) // 换文件时旧文件的选中框坐标已失效
    setStage('previewing')
    const k = detectFileKind(f)
    setKind(k)
    try {
      if (k === 'pdf') {
        setPdfDoc(await openPdf(f))
      } else {
        setPdfDoc(null)
      }
      if (k === 'docx') {
        // docx-preview 需要容器已挂载——PreviewPane 渲染后下一帧再填充；
        // rAF 回调不在外层 try/catch 范围内，必须自己捕获，否则异常变成
        // unhandled rejection，页面状态卡在 previewing
        requestAnimationFrame(() => {
          void (async () => {
            try {
              if (docxContainerRef.current) {
                await renderDocxTo(docxContainerRef.current, f)
                setStage('ready')
              }
            } catch (e) {
              setError(toErrorMessage(e))
              setStage('error')
            }
          })()
        })
        return
      }
      setStage('ready')
    } catch (e) {
      setError(toErrorMessage(e))
      setStage('error')
    }
  }

  /** 点击"开始识别"：栅格化 → 上传 → 收结果 */
  const runInference = async () => {
    if (!file) return
    setStage('working')
    setError(null)
    setSelected(null) // 重新识别会产生新的 detection 对象，旧选中失效
    try {
      let pages
      if (kind === 'image') {
        // 图片不栅格化，直接读尺寸后原样上传
        setProgress('读取图片…')
        const url = URL.createObjectURL(file)
        const { width, height } = await probeImageSize(url)
        pages = [{ pageIndex: 1, url, blob: file, width, height }]
      } else if (kind === 'pdf') {
        if (!pdfDoc) throw new Error('PDF 尚未加载完成')
        pages = await rasterizePdf(pdfDoc.doc, (d, t) =>
          setProgress(`PDF 栅格化 ${d}/${t}`),
        )
      } else {
        const sections = docxContainerRef.current
          ? Array.from(docxContainerRef.current.querySelectorAll('section.docx'))
          : []
        if (!docxContainerRef.current || sections.length === 0) {
          throw new Error('Word 文档尚未渲染完成')
        }
        pages = await rasterizeDocxPages(sections, (d, t) =>
          setProgress(`Word 截图 ${d}/${t}`),
        )
      }

      setRasterPages(pages)
      setProgress(`识别中（${pages.length} 页）…`)
      const pageResults = await inferPages(pages, threshold || undefined)
      setResults(pageResults)
      setStage('done')
    } catch (e) {
      setError(toErrorMessage(e))
      setStage('error')
    } finally {
      setProgress('')
    }
  }

  const working = stage === 'working' || stage === 'previewing'

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <ScanSearch className="text-primary" />
          版面分析
        </h2>
        <p className="text-muted-foreground">
          上传图片 / PDF / Word 文档，调用 D-FINE 推理服务进行版面元素检测。
        </p>
      </div>

      {/* 工具栏：文件信息 + 阈值 + 识别按钮 + 状态行 */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="flex flex-wrap items-center gap-4 px-4 py-3">
          {file ? <FileChip file={file} kind={kind} /> : <span className="text-sm text-muted-foreground">未选择文件</span>}
          <div className="ml-auto flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              置信度
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-28 accent-primary"
              />
              <span className="w-8 text-right tabular-nums">
                {threshold.toFixed(2)}
              </span>
            </label>
            <Button onClick={runInference} disabled={!file || working}>
              {working && <Loader2 size={16} className="animate-spin" />}
              {stage === 'done' ? '重新识别' : '开始识别'}
            </Button>
          </div>
        </div>
        {/* 状态行：进度 / 错误 / 后端设备 */}
        {(progress || error || device) && (
          <div className="border-t px-4 py-1.5 text-xs">
            {progress && <span className="text-primary">{progress}</span>}
            {error && <span className="text-destructive">{error}</span>}
            {!progress && !error && device && (
              <span className="text-muted-foreground">推理设备：{device}</span>
            )}
          </div>
        )}
      </div>

      {/* 主区域：左预览 / 右结果；未选文件时上传区占整宽 */}
      {!file ? (
        <UploadZone onFile={handleFile} />
      ) : (
        <div className="grid h-[calc(100vh-15rem)] min-h-[420px] grid-cols-1 gap-4 md:h-[calc(100vh-16rem)] lg:grid-cols-2">
          <section className="min-h-0 overflow-hidden rounded-lg border">
            <PreviewPane
              kind={kind}
              file={file}
              pdfDoc={pdfDoc}
              docxContainerRef={docxContainerRef}
              rasterPages={rasterPages}
              selection={selected}
            />
          </section>
          <section className="min-h-0 overflow-hidden rounded-lg border">
            <ResultPane
              pages={rasterPages}
              results={results}
              id2label={id2label}
              minScore={threshold}
              selected={selected}
              onSelect={setSelected}
            />
          </section>
        </div>
      )}
    </div>
  )
}

/** 读图片原始像素尺寸（检测框坐标系就是这张图） */
function probeImageSize(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('无法读取图片尺寸'))
    img.src = url
  })
}

export default LayoutAnalyzePage
