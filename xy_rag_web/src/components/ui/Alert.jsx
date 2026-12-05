import { cn } from '../../lib/utils'

/**
 * 提示框组件
 *
 * 用于展示操作结果、错误信息或空状态提示。
 */
function Alert({ children, className, variant = 'default' }) {
  const variants = {
    default: 'bg-background text-foreground',
    destructive: 'border-destructive/50 text-destructive dark:border-destructive',
  }

  return (
    <div
      role="alert"
      className={cn(
        'relative w-full rounded-lg border p-4',
        variants[variant],
        className,
      )}
    >
      {children}
    </div>
  )
}

function AlertTitle({ children, className }) {
  return (
    <h5 className={cn('mb-1 font-medium leading-none tracking-tight', className)}>
      {children}
    </h5>
  )
}

function AlertDescription({ children, className }) {
  return (
    <div className={cn('text-sm', className)}>
      {children}
    </div>
  )
}

export { Alert, AlertTitle, AlertDescription }
