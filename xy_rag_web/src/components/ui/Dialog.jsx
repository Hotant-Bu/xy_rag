import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'

/**
 * 对话框组件
 *
 * 使用 createPortal 挂载到 document.body，避免被父容器裁剪。
 * 支持 ESC 关闭和点击遮罩关闭。
 */
function Dialog({ open, onClose, children, className }) {
  const overlayRef = useRef(null)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    if (open) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/30 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose()
      }}
      ref={overlayRef}
    >
      <div
        className={cn(
          'relative w-full max-w-lg rounded-lg border bg-card p-6 shadow-lg',
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

function DialogHeader({ children, className }) {
  return (
    <div className={cn('mb-4 flex flex-col gap-1.5', className)}>
      {children}
    </div>
  )
}

function DialogTitle({ children, className }) {
  return (
    <h2 className={cn('text-lg font-semibold leading-none tracking-tight', className)}>
      {children}
    </h2>
  )
}

function DialogDescription({ children, className }) {
  return (
    <p className={cn('text-sm text-muted-foreground', className)}>
      {children}
    </p>
  )
}

function DialogFooter({ children, className }) {
  return (
    <div className={cn('mt-6 flex justify-end gap-2', className)}>
      {children}
    </div>
  )
}

export { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter }
