import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, RefreshCw, Trash2, Edit, Tag } from 'lucide-react'
import { listDataTypes, deleteDataType } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Loading } from '../components/ui/Loading'
import { Empty } from '../components/ui/Empty'
import { Alert, AlertDescription } from '../components/ui/Alert'
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/Dialog'

/**
 * 数据类型列表页
 *
 * 管理数据类型模板，供创建集合时快速套用默认向量参数。
 */
function DataTypesPage() {
  const [dataTypes, setDataTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function fetchDataTypes() {
    try {
      setLoading(true)
      setError(null)
      const resp = await listDataTypes()
      setDataTypes(resp || [])
    } catch (err) {
      setError(err.message || '加载数据类型失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDataTypes()
  }, [])

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteDataType(deleteTarget.id)
      setDataTypes((prev) => prev.filter((dt) => dt.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || '删除失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">数据类型</h2>
          <p className="text-muted-foreground">预定义向量模板，创建集合时可一键套用默认配置。</p>
        </div>
        <Link to="/data-types/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新建数据类型
          </Button>
        </Link>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>类型列表</CardTitle>
            <CardDescription>共 {dataTypes.length} 条模板</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchDataTypes} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <Loading />
            </div>
          ) : dataTypes.length === 0 ? (
            <Empty text="暂无数据类型模板" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dataTypes.map((dt) => (
                <div
                  key={dt.id}
                  className="rounded-lg border bg-card p-4 transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold">{dt.label}</h3>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/data-types/${dt.id}/edit`}>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteTarget(dt)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    {dt.description || '暂无描述'}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="secondary">ID: {dt.id}</Badge>
                    {dt.vector_size ? (
                      <Badge variant="outline">{dt.vector_size} 维</Badge>
                    ) : (
                      <Badge variant="outline">稀疏向量</Badge>
                    )}
                    {dt.distance && <Badge variant="outline">{dt.distance}</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>
            即将删除数据类型 <strong>{deleteTarget?.label}</strong>（{deleteTarget?.id}），该操作不可恢复。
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

export default DataTypesPage
