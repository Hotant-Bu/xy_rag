/**
 * 判断上传文件的类型。
 *
 * 优先看 MIME（拖拽/粘贴场景可能为空），再按扩展名兜底。
 * 注意：老式 .doc（OLE 二进制）目前不支持——docx-preview 只解析 OOXML；
 * 需要 .doc 支持可换 LibreOffice 服务端转换，但那是后端改动，不在前端范围内。
 *
 * @returns {'image' | 'pdf' | 'docx' | 'unsupported'}
 */
export function detectFileKind(file) {
  const mime = file.type.toLowerCase()
  const name = file.name.toLowerCase()

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif|tiff?)$/.test(name)) {
    return 'image'
  }
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return 'pdf'
  }
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.endsWith('.docx')
  ) {
    return 'docx'
  }
  return 'unsupported'
}

/** input[type=file] 的 accept 值 */
export const ACCEPT = '.png,.jpg,.jpeg,.webp,.bmp,.gif,.tif,.tiff,.pdf,.docx'

/** 返回可读的体积描述，如 "2.4 MB" */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
