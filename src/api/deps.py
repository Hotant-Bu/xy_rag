"""
FastAPI 依赖注入

- 统一管理单例服务（Qdrant 客户端、数据类型服务、集合服务）
- 避免在请求处理函数中重复初始化
"""

from src.core.qdrant import get_qdrant_client
from src.services.collection_service import CollectionService
from src.services.data_type_service import DataTypeService

# 模块级单例：数据类型服务在启动时即加载配置
data_type_service: DataTypeService | None = None
collection_service: CollectionService | None = None


def get_data_type_service() -> DataTypeService:
    """获取数据类型服务单例"""
    global data_type_service
    if data_type_service is None:
        data_type_service = DataTypeService()
    return data_type_service


def get_collection_service() -> CollectionService:
    """获取集合服务单例（依赖 Qdrant 客户端与数据类型服务）"""
    global collection_service
    if collection_service is None:
        client = get_qdrant_client()
        dt_service = get_data_type_service()
        collection_service = CollectionService(client=client, data_type_service=dt_service)
    return collection_service
