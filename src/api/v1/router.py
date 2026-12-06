"""
API v1 路由聚合

- 将各业务模块路由统一挂载到 /api/v1 前缀下
"""

from fastapi import APIRouter

from src.api.v1.endpoints import collections, data_types, health, schemas

router = APIRouter(prefix="/api/v1")

router.include_router(health.router)
router.include_router(collections.router)
router.include_router(data_types.router)
router.include_router(schemas.router)
