/**
 * D-FINE 版面分析推理 API 封装。
 *
 * 推理服务与 xy_rag 主后端（/api/v1）分离，独立运行在 8081 端口且无 CORS，
 * 因此前端统一打 /la-api/*，由 Vite dev proxy（或生产反代）去掉 /la-api
 * 前缀转发到推理后端——后端真实路由是 POST /inference、GET /model/info。
 * 可用 VITE_LA_API_BASE 环境变量覆盖默认前缀。
 */
const API_BASE = import.meta.env.VITE_LA_API_BASE || '/la-api'

/** 拉取模型元信息（含 id2label 类别表）；失败返回 null，调用方用内置表兜底 */
export async function fetchModelInfo() {
  try {
    const resp = await fetch(`${API_BASE}/model/info`)
    if (!resp.ok) return null
    const json = await resp.json()
    const cfg = json?.model_config ?? {}
    const raw = cfg.id2label
    if (!raw) return null
    // JSON 对象 key 是字符串，统一转 number 方便索引
    const id2label = {}
    for (const [k, v] of Object.entries(raw)) id2label[Number(k)] = v
    return {
      id2label,
      numClasses: cfg.num_classes ?? 12,
      device: json?.devices?.[0] ?? '?',
    }
  } catch {
    return null // 服务未启动/网络错误：不阻塞页面，只失去动态类别表
  }
}

/**
 * 把一批栅格页一次性 POST 到 /inference。
 *
 * 后端 images 字段支持多文件批量（List[UploadFile]），每个文件 = 一页；
 * 响应 data.labels/boxes/scores 的下标与上传顺序一一对应。
 *
 * @param {Array} pages     栅格化后的页面位图（RasterPage）
 * @param {number} [confidence] 可选全局置信度阈值（Form 字段，后端过滤）
 * @returns {Promise<Array>} PageResult[]
 */
export async function inferPages(pages, confidence) {
  const form = new FormData()
  for (const page of pages) {
    form.append('images', page.blob, `page-${page.pageIndex}.png`)
  }
  if (confidence !== undefined && confidence > 0) {
    form.append('confidence', String(confidence))
  }

  const resp = await fetch(`${API_BASE}/inference`, { method: 'POST', body: form })
  if (!resp.ok) {
    const text = await resp.text().catch(() => '')
    throw new Error(`推理失败 HTTP ${resp.status}: ${text.slice(0, 200)}`)
  }
  const json = await resp.json()
  const { labels, boxes, scores } = json.data

  // 后端三个数组按图/框两级下标对齐，这里压平成每页 Detection[]
  return pages.map((page, i) => ({
    pageIndex: page.pageIndex,
    detections: (labels[i] ?? []).map((labelId, j) => ({
      labelId,
      box: boxes[i][j],
      score: scores[i][j],
    })),
  }))
}
