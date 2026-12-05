/**
 * 类别 ID -> 名称/颜色的映射。
 *
 * 默认值与 D-FINE 后端 dfine_la/config.py SUPPORTED_METADATA.id2label 保持一致；
 * 运行时会优先用 GET /model/info 返回的 id2label 覆盖（见 api.js），
 * 这样模型换 checkpoint 后前端无需改代码。
 */

/** 内置 12 类回退表（与后端配置一致） */
export const FALLBACK_ID2LABEL = {
  0: 'Caption',
  1: 'Footnote',
  2: 'Formula',
  3: 'Text',
  4: 'Page-footer',
  5: 'Page-header',
  6: 'Picture',
  7: 'Title',
  8: 'Table',
  9: 'Code Block',
  10: 'Stamp',
  11: 'Chemical Structure',
}

/** 每个类别一个固定配色（叠加框、图例、列表徽章共用，保证同类别同色） */
export const LABEL_COLORS = {
  0: '#22c55e', // Caption        绿
  1: '#64748b', // Footnote       灰
  2: '#f59e0b', // Formula        橙
  3: '#3b82f6', // Text           蓝
  4: '#94a3b8', // Page-footer    浅灰
  5: '#8b5cf6', // Page-header    紫
  6: '#ec4899', // Picture        粉
  7: '#ef4444', // Title          红
  8: '#14b8a6', // Table          青
  9: '#a3e635', // Code Block     黄绿
  10: '#eab308', // Stamp          金
  11: '#06b6d4', // Chemical       蓝绿
}

/** 取类别显示名，未知 ID 兜底为 "类别 N" */
export function labelName(id2label, id) {
  return id2label[id] ?? `类别 ${id}`
}

/** 取类别配色，未知 ID 用轮换灰阶兜底 */
export function labelColor(id) {
  return LABEL_COLORS[id] ?? `hsl(${(id * 47) % 360} 60% 50%)`
}
