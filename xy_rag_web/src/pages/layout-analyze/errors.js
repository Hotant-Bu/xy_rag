/**
 * 错误信息归一化。
 *
 * DOM API（img.onerror / html-to-image 内部截图等）经常直接 reject 一个
 * Event 对象而非 Error——String(e) 会得到无意义的 "[object Event]"。
 * 这里把 Event 展开成可读信息，其他类型兜底序列化。
 */
export function toErrorMessage(e) {
  if (e instanceof Error) return e.message
  if (e instanceof Event) {
    // img/script 等元素加载失败时，target 上带着失败的 URL
    const t = e.target
    const src = t?.src || t?.currentSrc || t?.href || ''
    return `资源加载失败 (${e.type})${src ? `: ${src.slice(0, 120)}` : ''}`
  }
  if (typeof e === 'string') return e
  try {
    return JSON.stringify(e)
  } catch {
    return String(e)
  }
}
