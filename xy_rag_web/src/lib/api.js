/**
 * 后端 API 封装
 *
 * Vite 开发服务器配置了 /api 代理到 http://127.0.0.1:8000，
 * 因此前端可以直接使用相对路径 /api/v1/xxx。
 */
const BASE = '/api/v1'

/**
 * 统一的 JSON 请求封装。
 *
 * @param {string} path - API 路径（不含 BASE）
 * @param {object} [options={}] - fetch 参数
 * @returns {Promise<any>} JSON 响应
 * @throws {Error} 网络错误或业务异常（code !== 2xx）
 */
async function request(path, options = {}) {
  const url = `${BASE}${path}`
  const resp = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data
  const text = await resp.text()
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!resp.ok) {
    const message = data?.detail || data?.message || `请求失败：${resp.status}`
    const err = new Error(message)
    err.status = resp.status
    err.data = data
    throw err
  }

  return data
}

/**
 * 健康检查
 */
export function getHealth() {
  return request('/health')
}

/**
 * 就绪检查
 */
export function getReady() {
  return request('/health/ready')
}

/**
 * 获取集合列表
 *
 * @param {object} params - 查询参数
 * @param {string} [params.tenant_id] - 租户 ID
 * @param {boolean} [params.all_tenants] - 是否返回全部租户
 */
export function listCollections(params = {}) {
  const qs = new URLSearchParams()
  if (params.tenant_id) qs.set('tenant_id', params.tenant_id)
  if (params.all_tenants) qs.set('all_tenants', 'true')
  const query = qs.toString() ? `?${qs.toString()}` : ''
  return request(`/collections${query}`)
}

/**
 * 获取单个集合详情
 *
 * @param {string} qdrantName - Qdrant 集合全名
 */
export function getCollection(qdrantName) {
  return request(`/collections/${encodeURIComponent(qdrantName)}`)
}

/**
 * 创建集合
 *
 * @param {object} payload - 创建请求体
 */
export function createCollection(payload) {
  return request('/collections', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * 更新集合
 *
 * @param {string} qdrantName - Qdrant 集合全名
 * @param {object} payload - 更新请求体
 */
export function updateCollection(qdrantName, payload) {
  return request(`/collections/${encodeURIComponent(qdrantName)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

/**
 * 删除集合
 *
 * @param {string} qdrantName - Qdrant 集合全名
 */
export function deleteCollection(qdrantName) {
  return request(`/collections/${encodeURIComponent(qdrantName)}`, {
    method: 'DELETE',
  })
}

/**
 * 获取数据类型列表
 */
export function listDataTypes() {
  return request('/data-types')
}

/**
 * 获取单个数据类型
 *
 * @param {string} id - 数据类型 ID
 */
export function getDataType(id) {
  return request(`/data-types/${encodeURIComponent(id)}`)
}

/**
 * 创建数据类型
 *
 * @param {object} payload - 数据类型请求体
 */
export function createDataType(payload) {
  return request('/data-types', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * 更新数据类型
 *
 * @param {string} id - 数据类型 ID
 * @param {object} payload - 数据类型请求体
 */
export function updateDataType(id, payload) {
  return request(`/data-types/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/**
 * 删除数据类型
 *
 * @param {string} id - 数据类型 ID
 */
export function deleteDataType(id) {
  return request(`/data-types/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

/**
 * 获取集合创建 JSON Schema
 */
export function getCollectionCreateSchema() {
  return request('/schemas/collection-create')
}

/**
 * 获取集合更新 JSON Schema
 */
export function getCollectionUpdateSchema() {
  return request('/schemas/collection-update')
}
