import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { renderPageToCanvas } from './pdf'

/**
 * 左栏：原始文件预览 + 选中检测框的联动高亮。
 * - image：<img> 直接显示
 * - pdf：pdf.js 逐页渲染到 canvas（左边无叠加框，点选后出现高亮）
 * - docx：docx-preview 渲染出的 DOM 直接塞进容器（见页面里 renderDocxTo 调用）
 *
 * 坐标换算核心：检测框的坐标系是"送检栅格图"的像素空间
 * （图片=原图；PDF=2x viewport；docx=pixelRatio 2 的 DOM 截图）。
 * 预览页显示尺寸各不相同，统一转成"占页比例"(x/w, y/h) 就能还原：
 * - image/pdf：高亮框放在每页的 relative 容器里，用 % 定位
 * - docx：section.offsetLeft/Top + 比例×section 尺寸 → 容器内像素定位
 */

/** 检测框 → 占页比例的 CSS 定位（预览任意缩放都适用） */
function boxStyleFraction(page, box) {
  const [x1, y1, x2, y2] = box
  return {
    left: `${(x1 / page.width) * 100}%`,
    top: `${(y1 / page.height) * 100}%`,
    width: `${((x2 - x1) / page.width) * 100}%`,
    height: `${((y2 - y1) / page.height) * 100}%`,
  }
}

/** 高亮框：描边+半透明填充，出现后平滑滚动到可视区中央 */
function HighlightBox({ style }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute z-10 rounded border-2 border-destructive bg-destructive/20"
      style={style}
    />
  )
}

export function PreviewPane({
  kind,
  file,
  pdfDoc,
  docxContainerRef,
  rasterPages,
  selection,
}) {
  // 图片文件：objectURL 用 useMemo 计算（首帧即可用），卸载/换文件时回收
  const imageUrl = useMemo(
    () => (kind === 'image' ? URL.createObjectURL(file) : null),
    [kind, file],
  )
  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
  }, [imageUrl])

  // 选中框对应的送检栅格页（比例换算的分母）
  const selPage = selection
    ? rasterPages.find((p) => p.pageIndex === selection.pageIndex)
    : undefined
  const frac =
    selection && selPage ? boxStyleFraction(selPage, selection.detection.box) : null

  // docx 的高亮需要像素定位：section 偏移 + 比例×section 尺寸
  const [docxStyle, setDocxStyle] = useState(null)
  useLayoutEffect(() => {
    if (kind !== 'docx' || !selection || !selPage || !docxContainerRef?.current) {
      setDocxStyle(null)
      return
    }
    const sections = docxContainerRef.current.querySelectorAll('section.docx')
    const section = sections[selection.pageIndex - 1]
    if (!section) {
      setDocxStyle(null)
      return
    }
    const [x1, y1, x2, y2] = selection.detection.box
    // 检测框 → 占页比例 → section 内的实际像素偏移（offsetParent=下面的 relative 容器）
    const fx = x1 / selPage.width
    const fy = y1 / selPage.height
    const fw = (x2 - x1) / selPage.width
    const fh = (y2 - y1) / selPage.height
    setDocxStyle({
      left: section.offsetLeft + fx * section.offsetWidth,
      top: section.offsetTop + fy * section.offsetHeight,
      width: fw * section.offsetWidth,
      height: fh * section.offsetHeight,
    })
  }, [kind, selection, selPage, docxContainerRef])

  return (
    <div className="h-full overflow-auto bg-muted/50 p-4">
      <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        原始文件
      </div>
      {kind === 'image' && imageUrl && (
        // relative 容器：高亮框用 % 定位，随图片任意缩放自动对齐
        <div className="relative mx-auto w-fit max-w-full">
          <img
            src={imageUrl}
            alt={file.name}
            className="mx-auto block max-w-full rounded-lg bg-card shadow"
          />
          {frac && <HighlightBox style={frac} />}
        </div>
      )}
      {kind === 'pdf' && pdfDoc && (
        <PdfPreview
          doc={pdfDoc.doc}
          numPages={pdfDoc.numPages}
          selection={selection}
          frac={frac}
        />
      )}
      {kind === 'docx' && (
        // relative 让内部 absolute 高亮以此为定位基准；
        // docx-preview 渲染目标由页面填充
        <div className="relative">
          <div
            ref={docxContainerRef}
            className="docx-wrapper mx-auto max-w-full rounded-lg bg-card p-4 shadow [&_section.docx]:mx-auto [&_section.docx]:my-4 [&_section.docx]:shadow"
          />
          {docxStyle && <HighlightBox style={docxStyle} />}
        </div>
      )}
    </div>
  )
}

/** PDF 逐页预览：为每页建一个 canvas 并渲染；选中页叠加高亮框 */
function PdfPreview({ doc, numPages, selection, frac }) {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(600)

  // 跟随容器宽度重绘（简单起见用 ResizeObserver）
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth - 16))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="space-y-4">
      {Array.from({ length: numPages }, (_, i) => (
        <PdfPageCanvas
          key={i}
          doc={doc}
          page={i + 1}
          width={width}
          highlight={selection && selection.pageIndex === i + 1 ? frac : null}
        />
      ))}
    </div>
  )
}

function PdfPageCanvas({ doc, page, width, highlight }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || width <= 0) return
    let cancelled = false
    /** @type {import('pdfjs-dist').RenderTask | null} */
    let task = null
    doc
      .getPage(page)
      .then((p) => {
        if (cancelled) return
        task = renderPageToCanvas(p, canvas, width)
        task.promise.catch(() => {})
      })
      .catch(() => {})
    return () => {
      cancelled = true
      // 必须真正取消：同一 canvas 上的并发渲染会互相重置 canvas.width，
      // 抹掉已应用的 viewport 翻转矩阵，导致画面上下颠倒
      task?.cancel()
    }
  }, [doc, page, width])

  return (
    // relative 容器：% 定位的高亮框随 canvas 显示尺寸自动对齐
    <div className="relative">
      <canvas
        ref={ref}
        className="mx-auto block w-full max-w-full rounded-lg bg-card shadow"
      />
      {highlight && <HighlightBox style={highlight} />}
    </div>
  )
}
