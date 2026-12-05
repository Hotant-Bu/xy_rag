import { useCallback, useRef, useState } from 'react'
import { Upload, FileImage, FileText, File } from 'lucide-react'
import { ACCEPT, detectFileKind, formatSize } from './fileTypes'
import { cn } from '../../lib/utils'

/**
 * 上传区：支持点击选择 + 拖拽。
 * 只负责"拿到文件并校验类型"，识别逻辑在 LayoutAnalyzePage。
 */
export function UploadZone({ onFile, disabled }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState(null)

  const handleFile = useCallback(
    (file) => {
      if (!file) return
      const kind = detectFileKind(file)
      if (kind === 'unsupported') {
        // .doc（旧二进制格式）等走不到渲染管线，直接提示
        setError(`不支持的文件类型：${file.name}（支持 图片 / PDF / .docx）`)
        return
      }
      setError(null)
      onFile(file)
    },
    [onFile],
  )

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) handleFile(e.dataTransfer.files?.[0])
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-card p-10 transition',
          dragging
            ? 'border-primary bg-accent'
            : 'border-input hover:border-muted-foreground/50',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <Upload className="h-10 w-10 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">点击选择或拖拽文件到此处</div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground/70">
          <span className="flex items-center gap-1">
            <FileImage size={14} />
            图片
          </span>
          <span className="flex items-center gap-1">
            <FileText size={14} />
            PDF
          </span>
          <span className="flex items-center gap-1">
            <File size={14} />
            Word (.docx)
          </span>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0])
            e.target.value = '' // 允许重复选同一文件
          }}
        />
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <p className="mt-1 text-xs text-muted-foreground/70">
        提示：老版 .doc 不支持，请先另存为 .docx；文件大小建议 &lt; 50MB
      </p>
    </div>
  )
}

/** 顶部已选文件信息条 */
export function FileChip({ file, kind }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md bg-muted px-3 py-1.5 text-sm text-muted-foreground">
      <FileText size={15} />
      {file.name}
      <span className="text-xs text-muted-foreground/70">
        {kind.toUpperCase()} · {formatSize(file.size)}
      </span>
    </span>
  )
}
