import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import Form from '@rjsf/core'
import validator from '@rjsf/validator-ajv8'
import { ChevronLeft, Save, Loader2 } from 'lucide-react'
import {
  createCollection,
  updateCollection,
  getCollection,
  listDataTypes,
  getCollectionCreateSchema,
  getCollectionUpdateSchema,
} from '../lib/api'
import { localizeCollectionSchema } from '../lib/qdrantSchemaZh'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Alert, AlertDescription } from '../components/ui/Alert'
import { Loading } from '../components/ui/Loading'

/**
 * 集合创建 / 编辑页
 *
 * 创建时通过下拉选择数据类型，自动回填默认 Qdrant 配置，并提供 RJSF 表单进行细粒度编辑。
 * 编辑时加载现有元数据，使用更新模式对应的 JSON Schema。
 */
function CollectionFormPage() {
  const { qdrantName } = useParams()
  const isEdit = !!qdrantName
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [dataTypes, setDataTypes] = useState([])
  const [schema, setSchema] = useState(null)
  const [uiSchema, setUiSchema] = useState({})

  // 业务字段
  const [tenantId, setTenantId] = useState('default')
  const [baseName, setBaseName] = useState('')
  const [description, setDescription] = useState('')
  const [dataTypeId, setDataTypeId] = useState('')

  // qdrant_config 表单数据，由 RJSF 维护
  const [qdrantConfig, setQdrantConfig] = useState({})

  useEffect(() => {
    async function init() {
      try {
        setLoading(true)
        const [types, schemaResp] = await Promise.all([
          listDataTypes(),
          isEdit ? getCollectionUpdateSchema() : getCollectionCreateSchema(),
        ])
        setDataTypes(types || [])
        const localizedSchema = localizeCollectionSchema(
          schemaResp.schema,
          isEdit ? 'update' : 'create',
        )
        setSchema(localizedSchema)
        setUiSchema(schemaResp.ui_schema || {})

        if (isEdit) {
          const collection = await getCollection(qdrantName)
          setTenantId(collection.tenant_id || '')
          setBaseName(collection.base_name || '')
          setDescription(collection.description || '')
          setDataTypeId(collection.data_type_id || '')
          // 编辑时默认回填现有 metadata，其余字段由用户自行在 RJSF 中填写
          setQdrantConfig({
            metadata: collection.metadata || {},
          })
        }
      } catch (err) {
        setError(err.message || '加载初始化数据失败')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [isEdit, qdrantName])

  /**
   * 切换数据类型时，将 default_params 作为 qdrant_config 默认值。
   * 仅创建模式生效，编辑模式保持不变。
   */
  function handleDataTypeChange(value) {
    setDataTypeId(value)
    if (isEdit) return
    const selected = dataTypes.find((dt) => dt.id === value)
    if (selected && selected.default_params) {
      try {
        setQdrantConfig(JSON.parse(JSON.stringify(selected.default_params)))
      } catch {
        setQdrantConfig({})
      }
    } else {
      setQdrantConfig({})
    }
  }

  /**
   * 将 description 同步到 qdrant_config.metadata.description。
   * 编辑模式下后端只接收 qdrant_config，因此必须通过 metadata 更新描述。
   * 创建模式下后端会优先使用 description 字段，这里同步也无副作用。
   */
  useEffect(() => {
    setQdrantConfig((prev) => ({
      ...prev,
      metadata: { ...(prev.metadata || {}), description },
    }))
  }, [description])

  /**
   * 隐藏 RJSF 中的 metadata 字段，避免与独立的 description 输入框冲突。
   */
  const finalUiSchema = useMemo(
    () => ({
      ...uiSchema,
      metadata: { ...(uiSchema.metadata || {}), 'ui:widget': 'hidden' },
    }),
    [uiSchema],
  )

  const dataTypeOptions = useMemo(
    () => [
      { value: '', label: '自定义配置（不套用数据类型）' },
      ...(dataTypes || []).map((dt) => ({
        value: dt.id,
        label: `${dt.label}${dt.vector_size ? ` · ${dt.vector_size} 维` : ''}`,
      })),
    ],
    [dataTypes],
  )

  async function handleSubmit() {
    try {
      setSaving(true)
      setError(null)
      const payload = {
        tenant_id: tenantId,
        base_name: baseName,
        description: description || undefined,
        data_type_id: dataTypeId || undefined,
        qdrant_config: qdrantConfig,
      }
      const finalConfig = {
        ...qdrantConfig,
        metadata: { ...(qdrantConfig.metadata || {}), description },
      }
      if (isEdit) {
        await updateCollection(qdrantName, { qdrant_config: finalConfig })
      } else {
        await createCollection(payload)
      }
      navigate('/collections')
    } catch (err) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loading text="正在加载配置..." />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/collections" className="flex items-center hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          集合列表
        </Link>
        <span>/</span>
        <span>{isEdit ? '编辑集合' : '新建集合'}</span>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isEdit ? '编辑集合' : '新建集合'}
        </h2>
        <p className="text-muted-foreground">
          {isEdit
            ? '修改集合参数与元数据。'
            : '选择数据类型并补充 Qdrant 配置，快速创建向量集合。'}
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>基础信息</CardTitle>
          <CardDescription>租户、数据类型与业务名称用于生成 Qdrant 集合名</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">租户 ID</label>
            <Input
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              placeholder="default"
              disabled={isEdit}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">业务名称</label>
            <Input
              value={baseName}
              onChange={(e) => setBaseName(e.target.value)}
              placeholder="例如 product_vectors"
              disabled={isEdit}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">数据类型</label>
            <Select value={dataTypeId} onChange={(e) => handleDataTypeChange(e.target.value)} disabled={isEdit}>
              {dataTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5 md:col-span-3">
            <label className="text-sm font-medium">描述</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="简短描述该集合的用途"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Qdrant 配置</CardTitle>
          <CardDescription>
            下方表单由后端自动生成的 JSON Schema 驱动，字段标题与说明已转为中文，提交时仍使用 Qdrant 原始字段名
          </CardDescription>
        </CardHeader>
        <CardContent>
          {schema ? (
            <Form
              schema={schema}
              uiSchema={finalUiSchema}
              formData={qdrantConfig}
              validator={validator}
              onChange={({ formData }) => setQdrantConfig(formData)}
              onSubmit={handleSubmit}
              noHtml5Validate
              showErrorList="top"
            >
              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      保存中
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEdit ? '更新集合' : '创建集合'}
                    </>
                  )}
                </Button>
              </div>
            </Form>
          ) : (
            <Loading text="正在加载 JSON Schema..." />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CollectionFormPage
