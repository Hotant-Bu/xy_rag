"""
健康检查接口

- 对外暴露 /health 与 /ready，便于网关/前端判断服务状态
- 同时返回 Qdrant 连接状态，帮助排查网络问题
"""

from fastapi import APIRouter, Depends

from src.core.config import settings
from src.core.qdrant import QdrantClientManager, get_qdrant_client

router = APIRouter(prefix="/health", tags=["健康检查"])


@router.get("")
async def health_check():
    """基础健康检查：返回应用版本与配置摘要"""
    return {
        "status": "ok",
        "app_name": settings.app_name,
        "version": settings.app_version,
        "qdrant_host": settings.qdrant_host,
        "qdrant_port": settings.qdrant_port,
    }


@router.get("/ready")
async def readiness_check(client=Depends(get_qdrant_client)):
    """就绪探针：验证 Qdrant 实际可连接"""
    return QdrantClientManager.health_check()
