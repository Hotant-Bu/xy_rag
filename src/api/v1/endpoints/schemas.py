"""
JSON Schema 接口

- 将 Qdrant 原生 Pydantic 模型（CreateCollection / UpdateCollection）的 JSON Schema 暴露给前端
- 前端通过 react-jsonschema-form 等库自动渲染表单，从而完整覆盖 Qdrant 所有创建/更新参数
"""

from fastapi import APIRouter
from qdrant_client.http.models import CreateCollection, UpdateCollection

from src.schemas.collection import CollectionCreateSchemaResponse

router = APIRouter(prefix="/schemas", tags=["JSON Schema"])


@router.get("/collection-create", response_model=CollectionCreateSchemaResponse)
async def collection_create_schema():
    """
    返回创建集合的 JSON Schema（与 Qdrant CreateCollection 完全一致）。
    """
    schema = CreateCollection.model_json_schema()
    # 前端 RJSF 默认能处理 anyOf / $defs；
    # 这里额外提供部分 UI 提示，便于隐藏不常用字段或分组展示
    ui_schema = {
        "vectors": {
            "ui:emptyValue": None,
        },
        "hnsw_config": {"ui:optional": True},
        "optimizers_config": {"ui:optional": True},
        "wal_config": {"ui:optional": True},
        "quantization_config": {"ui:optional": True},
        "sparse_vectors": {"ui:optional": True},
        "strict_mode_config": {"ui:optional": True},
        "metadata": {"ui:optional": True, "ui:widget": "textarea"},
    }
    return CollectionCreateSchemaResponse(schema=schema, ui_schema=ui_schema)


@router.get("/collection-update", response_model=CollectionCreateSchemaResponse)
async def collection_update_schema():
    """
    返回更新集合参数的 JSON Schema（与 Qdrant UpdateCollection 完全一致）。
    """
    schema = UpdateCollection.model_json_schema()
    ui_schema = {
        "vectors": {"ui:optional": True},
        "params": {"ui:optional": True},
        "hnsw_config": {"ui:optional": True},
        "optimizers_config": {"ui:optional": True},
        "quantization_config": {"ui:optional": True},
        "sparse_vectors": {"ui:optional": True},
        "strict_mode_config": {"ui:optional": True},
        "metadata": {"ui:optional": True, "ui:widget": "textarea"},
    }
    return CollectionCreateSchemaResponse(schema=schema, ui_schema=ui_schema)
