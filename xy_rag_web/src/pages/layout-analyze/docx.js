import { renderAsync } from 'docx-preview'
import { toPng } from 'html-to-image'
import { toErrorMessage } from './errors'

/**
 * Word（.docx）处理：docx-preview 渲染 + html-to-image 栅格化。
 *
 * 后端只吃图片，所以 Word 走"浏览器内渲染成 DOM → 截图成 PNG"链路：
 * 1. renderAsync 把 docx 渲染成近似 Word 排版的 HTML（每页一个 section.docx）
 * 2. 左栏直接展示这个 DOM
 * 3. 送检时用 html-to-image 对每个 page section 截图，逐页上传
 */

/** 把 .docx 渲染进容器，返回渲染出的页（section）元素列表 */
export async function renderDocxTo(container, file) {
  container.innerHTML = ''
  const buffer = await file.arrayBuffer()
  await renderAsync(buffer, container, undefined, {
    // 尽量还原页眉页脚/分页，保证每页能独立截图
    renderHeaders: true,
    renderFooters: true,
    breakPages: true,
  })
  normalizeBtLrRotation(container)
  const sections = Array.from(container.querySelectorAll('section.docx'))
  // 个别文档没有分页节，兜底用整个容器当一页
  return sections.length > 0 ? sections : [container]
}

/**
 * 把已渲染的 docx 页元素逐个截图为 PNG。
 * pixelRatio=2 与 PDF 路径的 RENDER_SCALE=2 对齐，保证送检清晰度一致。
 */
export async function rasterizeDocxPages(sections, onProgress) {
  const pages = []
  for (let i = 0; i < sections.length; i++) {
    const el = sections[i]
    // 预检：剔除浏览器无法解码的 <img>（docx 里的 EMF/WMF 矢量图、
    // 空 MIME 的 data:;base64 等）。这些图在预览里也只是破图图标，
    // 不剔除会让 html-to-image 内嵌资源失败、reject 整页截图。
    const removed = await removeUndecodableImages(el)
    if (removed > 0) {
      console.warn(`第 ${i + 1} 页剔除了 ${removed} 张无法解码的图片（EMF/WMF 等）`)
    }
    // html-to-image 内部 img.onerror 直接 reject Event 对象，
    // 包一层带页码的可读错误，避免上层拿到 "[object Event]"
    const dataUrl = await toPng(el, { pixelRatio: 2, cacheBust: false }).catch((e) => {
      throw new Error(`第 ${i + 1} 页截图失败：${toErrorMessage(e)}`)
    })
    const blob = await (await fetch(dataUrl)).blob()
    pages.push({
      pageIndex: i + 1,
      url: URL.createObjectURL(blob),
      blob,
      width: el.offsetWidth * 2,
      height: el.offsetHeight * 2,
    })
    onProgress?.(i + 1, sections.length)
  }
  return pages
}

/**
 * 修正 docx-preview 对 OOXML textDirection=btLr（自下而上竖排）的模拟。
 *
 * 库的映射是 writing-mode:vertical-rl + transform:rotate(180deg)。
 * 当 btLr 出现在整节、大表格等容器级元素上时（部分工具/WPS 导出的
 * 试卷常见），rotate(180) 会把内容整体翻转 180°，表现为"全是倒的"。
 * 这里剥掉 rotate、只留竖排：文字正立，阅读方向从"下→上"变"上→下"，
 * 远比整页倒置可读。图片等元素的 rotate 无竖排属性，不受影响。
 */
function normalizeBtLrRotation(container) {
  for (const el of Array.from(container.querySelectorAll('*'))) {
    if (
      el.style.transform.includes('rotate(180deg)') &&
      el.style.writingMode.includes('vertical')
    ) {
      el.style.transform = el.style.transform.replace(/rotate\(180deg\)/, '').trim()
    }
  }
}

/**
 * 移除 root 下所有浏览器无法解码的 <img>，返回剔除数量。
 *
 * 判定：img.complete 且 naturalWidth===0 → 已解码失败；
 * 仍在加载的等 onload/onerror。data URL 的判定是同步完成的，
 * 不会引入额外网络等待。
 */
async function removeUndecodableImages(root) {
  const imgs = Array.from(root.querySelectorAll('img'))
  let removed = 0
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          const drop = () => {
            img.remove()
            removed++
            resolve()
          }
          if (img.complete) {
            // complete + naturalWidth=0 = 解码失败（EMF/WMF/坏链接）
            if (img.naturalWidth === 0) drop()
            else resolve()
          } else {
            img.onload = () => resolve()
            img.onerror = drop
          }
        }),
    ),
  )
  return removed
}
