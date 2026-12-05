import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, RefreshCw, Trash2, Edit, Database } from 'lucide-react'
import { listCollections, deleteCollection } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { Loading } from '../components/ui/Loading'
import { Empty } from '../components/ui/Empty'
import { Alert, AlertDescription } from '../components/ui/Alert'
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/Dialog'

/**
 * 集合列表页
 *
 * 展示所有 Qdrant collection，支持按租户过滤、搜索关键字、删除确认。
 */
function CollectionsPage() {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tenantId, setTenantId] = useState('')
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function fetchCollections() {
    try {
      setLoading(true)
      setError(null)
      const params = {}
      if (tenantId.trim()) params.tenant_id = tenantId.trim()
      const resp = await listCollections(params)
      setCollections(resp.items || [])
    } catch (err) {
      setError(err.message || '加载集合列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCollections()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteCollection(deleteTarget.qdrant_name)
      setCollections((prev) => prev.filter((c) => c.qdrant_name !== deleteTarget.qdrant_name))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || '删除失败')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = collections.filter((c) => {
    const text = search.trim().toLowerCase()
    if (!text) return true
    return (
      c.qdrant_name.toLowerCase().includes(text) ||
      (c.base_name && c.base_name.toLowerCase().includes(text)) ||
      (c.description && c.description.toLowerCase().includes(text))
    )
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">集合管理</h2>
          <p className="text-muted-foreground">查看、创建、编辑和删除 Qdrant 集合。</p>
        </div>
        <Link to="/collections/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新建集合
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>筛选</CardTitle>
          <CardDescription>按租户 ID 过滤后点击刷新生效</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex flex-col gap-2 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索集合名、业务名或描述..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Input
              placeholder="租户 ID"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              className="md:w-48"
            />
            <Button variant="outline" onClick={fetchCollections} disabled={loading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>集合列表</CardTitle>
          <CardDescription>共 {filtered.length} 条记录</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <Loading />
            </div>
          ) : filtered.length === 0 ? (
            <Empty text={search ? '没有匹配的集合' : '暂无集合，点击右上角创建'} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="border-b">
                  <tr className="text-left text-muted-foreground">
                    <th className="pb-2 font-medium">集合名称</th>
                    <th className="pb-2 font-medium">租户</th>
                    <th className="pb-2 font-medium">数据类型</th>
                    <th className="pb-2 font-medium">状态</th>
                    <th className="pb-2 font-medium">points</th>
                    <th className="pb-2 text-right font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((c) => (
                    <tr key={c.qdrant_name} className="hover:bg-muted/50">
                      <td className="py-3 align-middle font-medium">
                        <div className="flex items-center gap-2">
                          <Database className="h-4 w-4 text-muted-foreground" />
                          {c.base_name || c.qdrant_name}
                        </div>
                        <div className="text-xs text-muted-foreground">{c.qdrant_name}</div>
                      </td>
                      <td className="py-3 align-middle">{c.tenant_id || '-'}</td>
                      <td className="py-3 align-middle">{c.data_type_id || '-'}</td>
                      <td className="py-3 align-middle">
                        {c.status ? (
                          <Badge variant={c.status === 'green' ? 'default' : 'secondary'}>
                            {c.status}
                          </Badge>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 align-middle">{c.points_count ?? 0}</td>
                      <td className="py-3 align-middle text-right">
                        <div className="flex justify-end gap-2">
                          <Link to={`/collections/${encodeURIComponent(c.qdrant_name)}/edit`}>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTarget(c)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>
            即将删除集合 <strong>{deleteTarget?.qdrant_name}</strong>，该操作不可恢复。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
            取消
          </Button>
          <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? '删除中...' : '确认删除'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}

export default CollectionsPage
