import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ChevronLeft, Save, Loader2 } from 'lucide-react'
import {
  createDataType,
  updateDataType,
  getDataType,
} from '../lib/api'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Alert, AlertDescription } from '../components/ui/Alert'
import { Loading } from '../components/ui/Loading'

/**
 * 数据类型创建 / 编辑页
 *
 * 数据类型是业务语义到 Qdrant 配置的模板。
 * 这里提供表单维护 label、description、vector_size、distance 与 default_params JSON。
 */
function DataTypeFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const [form, setForm] = useState({
    id: '',
    label: '',
    description: '',
    vector_size: '',
    distance: 'Cosine',
    default_params: '',
  })

  useEffect(() => {
    if (!isEdit) return
    async function load() {
      try {
        setLoading(true)
        const dt = await getDataType(id)
        setForm({
          id: dt.id,
          label: dt.label,
          description: dt.description || '',
          vector_size: dt.vector_size ?? '',
          distance: dt.distance || 'Cosine',
          default_params: dt.default_params
            ? JSON.stringify(dt.default_params, null, 2)
            : '',
        })
      } catch (err) {
        setError(err.message || '加载数据类型失败')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isEdit, id])

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      setSaving(true)
      setError(null)

      let defaultParams = {}
      if (form.default_params.trim()) {
        try {
          defaultParams = JSON.parse(form.default_params)
        } catch {
          throw new Error('default_params 不是有效的 JSON')
        }
      }

      const payload = {
        id: form.id.trim(),
        label: form.label.trim(),
        description: form.description.trim() || undefined,
        vector_size: form.vector_size ? Number(form.vector_size) : null,
        distance: form.distance || null,
        default_params: defaultParams,
      }

      if (!payload.id) throw new Error('ID 不能为空')
      if (!payload.label) throw new Error('名称不能为空')
      if (form.vector_size && (isNaN(payload.vector_size) || payload.vector_size < 1)) {
        throw new Error('向量维度必须 >= 1，或不填')
      }

      if (isEdit) {
        await updateDataType(id, payload)
      } else {
        await createDataType(payload)
      }
      navigate('/data-types')
    } catch (err) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loading text="正在加载数据类型..." />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/data-types" className="flex items-center hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          数据类型列表
        </Link>
        <span>/</span>
        <span>{isEdit ? '编辑数据类型' : '新建数据类型'}</span>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isEdit ? '编辑数据类型' : '新建数据类型'}
        </h2>
        <p className="text-muted-foreground">
          配置一组默认向量参数，供创建集合时自动回填。
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>基础信息</CardTitle>
            <CardDescription>ID 作为唯一标识，创建后不可修改</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">唯一 ID</label>
              <Input
                value={form.id}
                onChange={(e) => handleChange('id', e.target.value)}
                placeholder="例如 text_embedding_768"
                disabled={isEdit}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">显示名称</label>
              <Input
                value={form.label}
                onChange={(e) => handleChange('label', e.target.value)}
                placeholder="例如文本 Embedding 768"
                required
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-medium">描述</label>
              <Input
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="简要说明该数据类型的使用场景"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">稠密向量维度</label>
              <Input
                type="number"
                value={form.vector_size}
                onChange={(e) => handleChange('vector_size', e.target.value)}
                placeholder="稀疏向量请留空"
                min={1}
              />
              <p className="text-xs text-muted-foreground">稀疏向量（如 SPLADE / BGE-M3）可不填</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">距离函数</label>
              <Select
                value={form.distance}
                onChange={(e) => handleChange('distance', e.target.value)}
              >
                <option value="Cosine">Cosine</option>
                <option value="Euclid">Euclid</option>
                <option value="Dot">Dot</option>
                <option value="Manhattan">Manhattan</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>默认 Qdrant 配置</CardTitle>
            <CardDescription>
              创建集合时若未提供对应配置，将自动合并以下 JSON 片段
            </CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              value={form.default_params}
              onChange={(e) => handleChange('default_params', e.target.value)}
              placeholder={`例如：
{
  "vectors": {
    "size": 768,
    "distance": "Cosine"
  }
}`}
              rows={10}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              请填写合法的 JSON 对象。留空则表示不自动回填。
            </p>
          </CardContent>
        </Card>

        <div className="mt-4 flex justify-end gap-2">
          <Link to="/data-types">
            <Button type="button" variant="outline">取消</Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                保存中
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {isEdit ? '更新' : '创建'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default DataTypeFormPage
