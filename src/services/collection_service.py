"""
集合业务服务

- 封装 Qdrant 原生命令，对外暴露多租户语义
- 负责 collection 名生成/解析、数据类型默认配置合并、元数据写入
"""

from datetime import datetime, timezone
from typing import Any

from qdrant_client import QdrantClient
from qdrant_client.http.models import CollectionInfo

from src.core.exceptions import CollectionNameError, CollectionNotFoundError
from src.core.tenant import (
    build_qdrant_collection_name,
    get_tenant_prefix,
    parse_qdrant_collection_name,
)
from src.schemas.collection import (
    CollectionCreateRequest,
    CollectionDetailResponse,
    CollectionItem,
    CollectionListResponse,
    CollectionUpdateRequest,
)
from src.services.data_type_service import DataTypeService


class CollectionService:
    """集合 CRUD 与多租户封装"""

    def __init__(self, client: QdrantClient, data_type_service: DataTypeService):
        self.client = client
        self.data_type_service = data_type_service

    # ---------- 内部工具方法 ----------

    def _qdrant_collection_exists(self, qdrant_name: str) -> bool:
        """检查 Qdrant 中是否已存在该 collection"""
        try:
            self.client.get_collection(qdrant_name)
            return True
        except Exception:
            return False

    def _extract_meta(self, info: CollectionInfo | dict) -> dict[str, Any]:
        """
        从 CollectionInfo 中读取 metadata / payload_schema 中的业务元信息。
        兼容 Pydantic 模型与字典两种形态。
        """
        if isinstance(info, CollectionInfo):
            raw = info.model_dump(by_alias=True, exclude_none=True)
        elif isinstance(info, dict):
            raw = info
        else:
            raw = {}

        config = raw.get("config", {})
        params = config.get("params", {})
        metadata = params.get("metadata", {}) or {}
        return metadata

    def _build_item(self, qdrant_name: str, info: CollectionInfo | None = None) -> CollectionItem:
        """
        将 Qdrant collection 转换为带业务解析的列表项。
        如果 info 为 None，则只返回基础解析信息。
        """
        parsed = parse_qdrant_collection_name(qdrant_name)
        metadata = {}
        status = None
        vectors_count = 0
        indexed_vectors_count = 0
        points_count = 0

        if info is not None:
            raw = info.model_dump(by_alias=True, exclude_none=True)
            metadata = self._extract_meta(info)
            status = raw.get("status")
            vectors_count = raw.get("vectors_count", 0)
            indexed_vectors_count = raw.get("indexed_vectors_count", 0)
            points_count = raw.get("points_count", 0)

        return CollectionItem(
            qdrant_name=qdrant_name,
            tenant_id=parsed.get("tenant_id", ""),
            data_type_id=parsed.get("data_type_id") or metadata.get("data_type_id"),
            base_name=parsed.get("base_name", qdrant_name),
            description=metadata.get("description"),
            status=status,
            vectors_count=vectors_count,
            indexed_vectors_count=indexed_vectors_count,
            points_count=points_count,
            metadata=metadata,
        )

    # ---------- 公共方法 ----------

    def list_collections(
        self,
        tenant_id: str | None = None,
        all_tenants: bool = False,
    ) -> CollectionListResponse:
        """
        列出集合。
        - 默认按租户前缀过滤
        - all_tenants=True 时返回全部 collection（管理员视图）
        """
        try:
            collections = self.client.get_collections().collections
        except Exception as exc:
            raise CollectionNotFoundError(detail=f"无法获取 Qdrant 集合列表：{exc}") from exc

        qdrant_names = [col.name for col in collections]

        if not all_tenants and tenant_id:
            prefix = get_tenant_prefix(tenant_id)
            qdrant_names = [name for name in qdrant_names if name.startswith(prefix)]

        items: list[CollectionItem] = []
        for name in qdrant_names:
            try:
                info = self.client.get_collection(name)
                item = self._build_item(name, info)
            except Exception:
                # 兼容集合在获取详情期间被删除的竞态
                item = self._build_item(name)
            items.append(item)

        return CollectionListResponse(total=len(items), items=items)

    def create_collection(self, request: CollectionCreateRequest) -> CollectionDetailResponse:
        """
        创建集合。
        1. 根据数据类型回填默认 Qdrant 配置
        2. 在 metadata 中写入租户、数据类型、业务名等元信息
        3. 调用 Qdrant 创建 collection
        """
        qdrant_name = build_qdrant_collection_name(
            request.tenant_id,
            request.base_name,
            request.data_type_id,
        )

        if self._qdrant_collection_exists(qdrant_name):
            raise CollectionNameError(detail=f"集合 '{qdrant_name}' 已存在")

        # 深拷贝用户提交的 qdrant 配置，避免修改请求对象
        config_dict = request.qdrant_config.model_dump(by_alias=True, exclude_none=True)

        # 如果指定了数据类型，且用户未提供对应 vectors / sparse_vectors，则套用默认
        if request.data_type_id:
            dt = self.data_type_service.get(request.data_type_id)
            if dt and dt.default_params:
                for key in ("vectors", "sparse_vectors"):
                    if not config_dict.get(key) and dt.default_params.get(key):
                        config_dict[key] = dt.default_params[key]

        # 至少要有一个 vector 配置（稠密或稀疏）
        if not config_dict.get("vectors") and not config_dict.get("sparse_vectors"):
            raise CollectionNameError(
                detail="创建集合必须提供 vectors 或 sparse_vectors 配置，或选择带默认配置的数据类型"
            )

        # 写入业务元信息到 Qdrant metadata
        metadata = config_dict.get("metadata") or {}
        metadata.update({
            "tenant_id": request.tenant_id,
            "data_type_id": request.data_type_id or "",
            "base_name": request.base_name,
            "description": request.description or "",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        config_dict["metadata"] = metadata

        # 将 REST 字段名 vectors / sparse_vectors 映射为 qdrant_client 方法参数名
        config_dict["vectors_config"] = config_dict.pop("vectors", None)
        config_dict["sparse_vectors_config"] = config_dict.pop("sparse_vectors", None)

        try:
            self.client.create_collection(qdrant_name, **config_dict)
        except Exception as exc:
            raise CollectionNameError(detail=f"创建 Qdrant 集合失败：{exc}") from exc

        return self.get_collection(qdrant_name)

    def get_collection(self, qdrant_name: str) -> CollectionDetailResponse:
        """获取单个集合详情"""
        try:
            info = self.client.get_collection(qdrant_name)
        except Exception as exc:
            raise CollectionNotFoundError(
                detail=f"集合 '{qdrant_name}' 不存在或获取失败：{exc}"
            ) from exc

        raw = info.model_dump(by_alias=True, exclude_none=True)
        metadata = self._extract_meta(info)
        parsed = parse_qdrant_collection_name(qdrant_name)

        return CollectionDetailResponse(
            qdrant_name=qdrant_name,
            tenant_id=parsed.get("tenant_id", ""),
            data_type_id=parsed.get("data_type_id") or metadata.get("data_type_id"),
            base_name=parsed.get("base_name", qdrant_name),
            description=metadata.get("description"),
            status=raw.get("status"),
            vectors_count=raw.get("vectors_count", 0),
            indexed_vectors_count=raw.get("indexed_vectors_count", 0),
            points_count=raw.get("points_count", 0),
            metadata=metadata,
            raw_info=raw,
            created_at=metadata.get("created_at"),
        )

    def update_collection(
        self,
        qdrant_name: str,
        request: CollectionUpdateRequest,
    ) -> CollectionDetailResponse:
        """
        更新集合参数。
        将 UpdateCollection 模型字段映射为 qdrant_client.update_collection 的参数名。
        """
        if not self._qdrant_collection_exists(qdrant_name):
            raise CollectionNotFoundError(detail=f"集合 '{qdrant_name}' 不存在")

        config_dict = request.qdrant_config.model_dump(by_alias=True, exclude_none=True)

        # 映射字段名
        config_dict["vectors_config"] = config_dict.pop("vectors", None)
        config_dict["collection_params"] = config_dict.pop("params", None)
        config_dict["sparse_vectors_config"] = config_dict.pop("sparse_vectors", None)

        # metadata 更新时合并旧值
        if config_dict.get("metadata"):
            try:
                old_info = self.client.get_collection(qdrant_name)
                old_meta = self._extract_meta(old_info)
                old_meta.update(config_dict["metadata"])
                old_meta["updated_at"] = datetime.now(timezone.utc).isoformat()
                config_dict["metadata"] = old_meta
            except Exception:
                pass

        try:
            self.client.update_collection(qdrant_name, **config_dict)
        except Exception as exc:
            raise CollectionNameError(detail=f"更新 Qdrant 集合失败：{exc}") from exc

        return self.get_collection(qdrant_name)

    def delete_collection(self, qdrant_name: str) -> dict[str, str]:
        """删除集合"""
        if not self._qdrant_collection_exists(qdrant_name):
            raise CollectionNotFoundError(detail=f"集合 '{qdrant_name}' 不存在")

        try:
            self.client.delete_collection(qdrant_name)
        except Exception as exc:
            raise CollectionNameError(detail=f"删除 Qdrant 集合失败：{exc}") from exc

        return {"qdrant_name": qdrant_name, "status": "deleted"}
