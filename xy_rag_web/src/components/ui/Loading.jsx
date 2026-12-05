import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * 加载中组件
 *
 * @param {object} props
 * @param {string} [props.text='加载中...'] - 提示文字
 * @param {string} [props.className] - 自定义类名
 */
function Loading({ text = '加载中...', className }) {
  return (
    <div className={cn('flex items-center justify-center gap-2 text-sm text-muted-foreground', className)}>
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>{text}</span>
    </div>
  )
}

export { Loading }
