import { useEffect, useState } from 'react'
import { Activity, Database, Layers, Server } from 'lucide-react'
import { getHealth, getReady } from '../lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Loading } from '../components/ui/Loading'
import { Alert, AlertDescription, AlertTitle } from '../components/ui/Alert'

/**
 * 首页 / 概览
 *
 * 展示系统运行状态、Qdrant 连接健康度与统计信息。
 */
function HomePage() {
  const [health, setHealth] = useState(null)
  const [ready, setReady] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const [h, r] = await Promise.all([getHealth(), getReady()])
        setHealth(h)
        setReady(r)
      } catch (err) {
        setError(err.message || '获取状态失败')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loading text="正在加载系统状态..." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">系统概览</h2>
        <p className="text-muted-foreground">
          查看后端服务与 Qdrant 向量的健康状态。
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>状态获取失败</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">后端状态</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health?.status || '—'}</div>
            <p className="text-xs text-muted-foreground">
              {health?.app_name || 'XY RAG 多租户向量库管理系统'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Qdrant 就绪</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {ready?.status === 'ok' ? (
                <Badge variant="default">正常</Badge>
              ) : (
                <Badge variant="destructive">异常</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {ready?.qdrant_host}:{ready?.qdrant_port}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">集合数量</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready?.collection_count ?? '—'}</div>
            <p className="text-xs text-muted-foreground">Qdrant 中的 collection</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">数据类型</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">配置化模板</div>
            <p className="text-xs text-muted-foreground">创建集合时一键套用</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>版本信息</CardTitle>
          <CardDescription>后端配置摘要</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <div><span className="text-muted-foreground">应用名称：</span>{health?.app_name}</div>
          <div><span className="text-muted-foreground">版本：</span>{health?.version}</div>
          <div><span className="text-muted-foreground">Qdrant 地址：</span>{health?.qdrant_host}:{health?.qdrant_port}</div>
        </CardContent>
      </Card>
    </div>
  )
}

export default HomePage
