"""
集合管理接口

- 提供多租户视角下的 collection 增删改查
- 底层直接映射 Qdrant 原生 API，支持完整创建/更新参数
"""

from fastapi import APIRouter, Depends, Query

from src.api.deps import get_collection_service
from src.schemas.collection import (
    CollectionCreateRequest,
    CollectionDetailResponse,
    CollectionListResponse,
    CollectionUpdateRequest,
)
from src.services.collection_service import CollectionService

router = APIRouter(prefix="/collections", tags=["集合管理"])


@router.get("", response_model=CollectionListResponse)
async def list_collections(
    tenant_id: str | None = Query(default=None, description="租户 ID，为空时返回全部"),
    all_tenants: bool = Query(default=False, description="是否返回所有租户集合"),
    service: CollectionService = Depends(get_collection_service),
):
    """
    查询集合列表。
    - 传入 tenant_id 时按租户前缀过滤
    - all_tenants=true 时忽略租户过滤，返回管理员全局视图
    """
    return service.list_collections(tenant_id=tenant_id, all_tenants=all_tenants)


@router.post("", response_model=CollectionDetailResponse, status_code=201)
async def create_collection(
    request: CollectionCreateRequest,
    service: CollectionService = Depends(get_collection_service),
):
    """
    创建集合。
    请求体中 qdrant_config 字段为 Qdrant 原生 CreateCollection 对象，
    字段结构与 Qdrant Web UI / REST API 完全一致。
    """
    return service.create_collection(request)


@router.get("/{qdrant_name}", response_model=CollectionDetailResponse)
async def get_collection(
    qdrant_name: str,
    service: CollectionService = Depends(get_collection_service),
):
    """获取集合详情"""
    return service.get_collection(qdrant_name)


@router.patch("/{qdrant_name}", response_model=CollectionDetailResponse)
async def update_collection(
    qdrant_name: str,
    request: CollectionUpdateRequest,
    service: CollectionService = Depends(get_collection_service),
):
    """
    更新集合参数。
    qdrant_config 字段为 Qdrant 原生 UpdateCollection 对象。
    """
    return service.update_collection(qdrant_name, request)


@router.delete("/{qdrant_name}")
async def delete_collection(
    qdrant_name: str,
    service: CollectionService = Depends(get_collection_service),
):
    """删除集合"""
    return service.delete_collection(qdrant_name)
