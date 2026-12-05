import * as pdfjs from 'pdfjs-dist'
// Vite 的 ?url 导入：把 worker 脚本打包成静态资源 URL，避免跨域/CDN 依赖
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

/**
 * PDF 渲染与栅格化（pdf.js）。
 *
 * 两个用途共用一套渲染：
 * - 左栏预览：按显示宽度逐页画到 <canvas>（renderPageToCanvas）
 * - 送检：把每页按 RENDER_SCALE 高清画到离屏 canvas，导 PNG 上传（rasterizePdf）
 * 后端只接受图片字节，PDF 必须先转图；坐标系即栅格图像素。
 */

// worker 必须在 getDocument 前配置一次
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

/** 送检渲染倍率：2x ≈ 144dpi，兼顾小字清晰度与带宽/显存 */
const RENDER_SCALE = 2

/**
 * 打开 PDF 文件，返回 { doc, numPages }（doc 为 pdf.js 文档句柄，预览/送检共用）
 */
export async function openPdf(file) {
  const data = await file.arrayBuffer()
  const doc = await pdfjs.getDocument({ data }).promise
  return { doc, numPages: doc.numPages }
}

/**
 * 把 PDF 某一页渲染到指定 canvas，按目标显示宽度自适应缩放。
 * 返回 pdf.js RenderTask（含 .promise / .cancel()）——
 * 调用方必须在卸载或参数变化时 cancel()，否则同一 canvas 上的
 * 并发渲染会互相重置画布尺寸，把已应用的 viewport 翻转抹掉，
 * 导致画面上下颠倒。
 */
export function renderPageToCanvas(page, canvas, cssWidth) {
  const base = page.getViewport({ scale: 1 })
  const scale = cssWidth / base.width
  const viewport = page.getViewport({ scale })

  canvas.width = viewport.width
  canvas.height = viewport.height
  return page.render({ canvas, viewport })
}

/**
 * 把整个 PDF 逐页栅格化为 PNG，用于送检。
 * scale=2 的 viewport 尺寸就是检测框的坐标系，宽高一并返回。
 */
export async function rasterizePdf(doc, onProgress) {
  const pages = []
  const canvas = document.createElement('canvas') // 离屏复用

  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n)
    const viewport = page.getViewport({ scale: RENDER_SCALE })
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({ canvas, viewport }).promise

    // PNG 无损，避免 JPEG 压缩噪声影响小字检测
    const blob = await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('canvas.toBlob 失败'))),
        'image/png',
      ),
    )
    pages.push({
      pageIndex: n,
      url: URL.createObjectURL(blob),
      blob,
      width: viewport.width,
      height: viewport.height,
    })
    onProgress?.(n, doc.numPages)
  }
  return pages
}
