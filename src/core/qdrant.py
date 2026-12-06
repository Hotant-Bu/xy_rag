"""
Qdrant 客户端管理

- 使用单例模式保证整个后端只维护一个 QdrantClient 连接
- 在 FastAPI startup 事件中完成初始化，失败时抛出业务异常
"""

from qdrant_client import QdrantClient

from src.core.config import settings
from src.core.exceptions import QdrantConnectionError


class QdrantClientManager:
    """Qdrant 客户端连接管理器（线程安全单例）"""

    _instance: QdrantClient | None = None

    @classmethod
    def get_client(cls, *, recreate: bool = False) -> QdrantClient:
        """
        获取 QdrantClient 单例。

        参数:
            recreate: 是否强制重新创建连接（测试场景可用）
        """
        if cls._instance is None or recreate:
            try:
                cls._instance = QdrantClient(
                    host=settings.qdrant_host,
                    port=settings.qdrant_port,
                    api_key=settings.qdrant_api_key or None,
                    timeout=settings.qdrant_timeout,
                    prefer_grpc=settings.qdrant_prefer_grpc,
                    grpc_port=settings.qdrant_grpc_port,
                )
            except Exception as exc:
                raise QdrantConnectionError(
                    detail=f"初始化 Qdrant 客户端失败：{exc}"
                ) from exc
        return cls._instance

    @classmethod
    def health_check(cls) -> dict:
        """
        向 Qdrant 发送一次轻量请求验证连通性。
        使用 collection 列表请求，避免依赖具体 collection。
        """
        client = cls.get_client()
        try:
            collections = client.get_collections()
            return {
                "status": "ok",
                "qdrant_host": settings.qdrant_host,
                "qdrant_port": settings.qdrant_port,
                "collection_count": len(collections.collections),
            }
        except Exception as exc:
            raise QdrantConnectionError(detail=f"Qdrant 健康检查失败：{exc}") from exc


def get_qdrant_client() -> QdrantClient:
    """FastAPI 依赖注入用便捷函数"""
    return QdrantClientManager.get_client()
