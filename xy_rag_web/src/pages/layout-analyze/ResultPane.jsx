import { useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import { labelColor, labelName } from './labels'
import { cn } from '../../lib/utils'

/**
 * 右栏：识别结果。
 * 每页 = 栅格图 + SVG 叠加框（box 坐标=图像素坐标，viewBox 对齐即可自适应缩放）
 * + 下方按类别聚合的结果列表。
 * 点击某个框会通知页面选中（selected/onSelect），左栏原文档对应区块联动高亮。
 */
export function ResultPane({ pages, results, id2label, minScore = 0, selected, onSelect }) {
  const filtered = useMemo(
    () =>
      results.map((r) => ({
        ...r,
        detections: r.detections.filter((d) => d.score >= minScore),
      })),
    [results, minScore],
  )

  if (filtered.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/50 text-muted-foreground">
        <Layers size={40} />
        <p className="text-sm">识别结果将在这里展示</p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto bg-muted/50 p-4">
      <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        识别结果
      </div>
      <div className="space-y-6">
        {filtered.map((page) => (
          <ResultPage
            key={page.pageIndex}
            page={pages.find((p) => p.pageIndex === page.pageIndex)}
            result={page}
            id2label={id2label}
            selected={selected}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}

function ResultPage({ page, result, id2label, selected, onSelect }) {
  const [hovered, setHovered] = useState(null)

  // 按类别聚合统计（用于下方 badge 列表）
  const byLabel = useMemo(() => {
    const map = new Map()
    for (const d of result.detections) {
      const cur = map.get(d.labelId) ?? { count: 0, max: 0 }
      cur.count += 1
      cur.max = Math.max(cur.max, d.score)
      map.set(d.labelId, cur)
    }
    return [...map.entries()].sort((a, b) => b[1].count - a[1].count)
  }, [result.detections])

  return (
    <div className="rounded-lg border bg-card p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          第 {result.pageIndex} 页
        </span>
        <span className="text-xs text-muted-foreground">
          {result.detections.length} 个框
        </span>
      </div>

      {/* 栅格图 + SVG 叠加：viewBox 用像素尺寸，CSS 缩放时框自动跟随 */}
      <div className="relative">
        <img src={page.url} alt={`page ${page.pageIndex}`} className="w-full rounded" />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${page.width} ${page.height}`}
          preserveAspectRatio="none"
        >
          {result.detections.map((d, i) => {
            const [x1, y1, x2, y2] = d.box
            const color = labelColor(d.labelId)
            const active = hovered === i
            // 选中态：同一 detection 对象再点一次取消；对象身份比较，索引变化不受影响
            const isSel =
              selected?.detection === d && selected?.pageIndex === result.pageIndex
            return (
              <g
                key={i}
                className="cursor-pointer"
                onClick={() =>
                  onSelect(isSel ? null : { pageIndex: result.pageIndex, detection: d })
                }
              >
                <rect
                  x={x1}
                  y={y1}
                  width={x2 - x1}
                  height={y2 - y1}
                  fill={isSel ? `${color}55` : active ? `${color}33` : 'none'}
                  stroke={isSel ? 'hsl(var(--destructive))' : color}
                  strokeWidth={isSel || active ? 4 : 2}
                  vectorEffect="non-scaling-stroke"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                />
                {/* 悬浮提示：HTML 角标之外的兜底 */}
                <title>
                  {labelName(id2label, d.labelId)} {(d.score * 100).toFixed(1)}%
                </title>
              </g>
            )
          })}
        </svg>

        {/* 类别+置信度角标：用 HTML 层而非 SVG <text>——
            viewBox 非等比缩放会把文字拉伸变形，HTML 层始终按 CSS 像素渲染。
            pointer-events-none 让悬停/点击穿透到下层的 SVG 框。 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {result.detections.map((d, i) => {
            const [x1, y1] = d.box
            const color = labelColor(d.labelId)
            const topPct = (y1 / page.height) * 100
            const active = hovered === i
            const isSel =
              selected?.detection === d && selected?.pageIndex === result.pageIndex
            return (
              <span
                key={i}
                className={cn(
                  'absolute max-w-[35%] truncate rounded-sm px-1 py-px text-[10px] font-medium leading-tight text-white shadow-sm',
                  isSel ? 'ring-2 ring-destructive' : active ? 'ring-1 ring-white' : '',
                )}
                style={{
                  left: `${(x1 / page.width) * 100}%`,
                  top: `${topPct}%`,
                  // 框贴图上边缘时角标改放框内，避免溢出画布
                  transform: topPct > 3 ? 'translateY(-100%)' : 'translateY(2px)',
                  backgroundColor: isSel || active ? color : `${color}CC`,
                }}
              >
                {labelName(id2label, d.labelId)} {(d.score * 100).toFixed(0)}%
              </span>
            )
          })}
        </div>
      </div>

      {/* 类别聚合 badge 列表 */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {byLabel.map(([id, info]) => (
          <span
            key={id}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs text-white"
            style={{ backgroundColor: labelColor(id) }}
            title={`最高置信度 ${(info.max * 100).toFixed(1)}%`}
          >
            {labelName(id2label, id)}
            <span className="opacity-80">×{info.count}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
