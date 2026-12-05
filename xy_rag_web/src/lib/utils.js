import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn 工具函数
 *
 * 合并 clsx 条件类名与 tailwind-merge 的冲突处理，便于在组件中写简洁的 className。
 *
 * @param  {...(string | object | false | undefined)} inputs - 任意类名或条件对象
 * @returns {string} 合并后的 className 字符串
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
