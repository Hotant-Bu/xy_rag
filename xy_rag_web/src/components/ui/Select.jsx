import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

/**
 * 下拉选择组件
 *
 * 基于原生 select 封装，保持可访问性和 Tailwind 样式。
 */
const Select = forwardRef(function Select(
  { className, children, ...props },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(
        'flex h-9 w-full appearance-none rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
})

export { Select }
