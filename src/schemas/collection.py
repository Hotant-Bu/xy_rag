"""
集合（Collection）相关 Pydantic 模型

- 直接复用 qdrant_client.http.models 中的 CreateCollection / UpdateCollection，
  保证与 Qdrant 原生 API 完全对齐
- 外层包装多租户与业务字段：tenant_id、data_type_id、base_name、description
"""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field
from qdrant_client.http.models import (
    CreateCollection,
    UpdateCollection,
)


class CollectionCreateRequest(BaseModel):
    """
    创建集合的完整请求。
    qdrant_config 字段为 Qdrant 原生 CreateCollection 对象，
    前端通过 JSON Schema 表单渲染后可原样提交。
    """
    tenant_id: str = Field(default="default", min_length=1, description="租户 ID，用于集合名前缀隔离")
    data_type_id: str | None = Field(default=None, description="所选数据类型，留空则使用完全自定义配置")
    base_name: str = Field(..., min_length=1, max_length=100, description="集合业务名称，不含租户前缀")
    description: str | None = Field(default=None, description="集合备注，写入 Qdrant metadata")
    qdrant_config: CreateCollection = Field(
        ..., description="Qdrant 原生 CreateCollection 配置对象"
    )


class CollectionUpdateRequest(BaseModel):
    """
    更新集合参数请求，复用 Qdrant UpdateCollection。
    仅允许修改 optimizers、HNSW、quantization、strict_mode、metadata 等。
    """
    qdrant_config: UpdateCollection = Field(
        ..., description="Qdrant 原生 UpdateCollection 配置对象"
    )


class CollectionItem(BaseModel):
    """集合列表项，包含多租户解析后的元信息"""
    qdrant_name: str = Field(..., description="Qdrant 中真实集合名")
    tenant_id: str
    data_type_id: str | None
    base_name: str
    description: str | None
    status: str | None = Field(default=None, description="集合状态：green/yellow/red 等")
    vectors_count: int = 0
    indexed_vectors_count: int = 0
    points_count: int = 0
    metadata: dict[str, Any] = Field(default_factory=dict)


class CollectionListResponse(BaseModel):
    """集合列表响应"""
    total: int
    items: list[CollectionItem]


class CollectionDetailResponse(BaseModel):
    """集合详情响应：Qdrant 原生信息 + 解析后的业务元信息"""
    qdrant_name: str
    tenant_id: str
    data_type_id: str | None
    base_name: str
    description: str | None
    status: str | None
    vectors_count: int
    indexed_vectors_count: int
    points_count: int
    metadata: dict[str, Any]
    raw_info: dict[str, Any] = Field(default_factory=dict, description="Qdrant 返回的完整 CollectionInfo")
    created_at: str | None = None


class CollectionCreateSchemaResponse(BaseModel):
    """供前端 RJSF 表单使用的 JSON Schema"""
    json_schema: dict[str, Any] = Field(..., alias="schema")
    ui_schema: dict[str, Any] = Field(default_factory=dict)
