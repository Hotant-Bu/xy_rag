import { Inbox } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * 空状态组件
 *
 * 列表无数据时展示。
 */
function Empty({ text = '暂无数据', className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 py-12 text-sm text-muted-foreground',
        className,
      )}
    >
      <Inbox className="h-8 w-8 opacity-50" />
      <span>{text}</span>
    </div>
  )
}

export { Empty }
