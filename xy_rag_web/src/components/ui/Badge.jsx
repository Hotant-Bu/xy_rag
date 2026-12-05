import { cn } from '../../lib/utils'

/**
 * 徽标组件
 *
 * 用于展示状态、标签等小型信息块。
 */
function Badge({ children, className, variant = 'default' }) {
  const variants = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

export { Badge }
