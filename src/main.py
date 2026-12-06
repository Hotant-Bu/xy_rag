"""
FastAPI 应用入口

- 创建 FastAPI 实例并挂载 v1 路由
- 配置 CORS、全局异常处理、启动事件
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from src.api.v1.router import router as api_v1_router
from src.core.config import settings
from src.core.exceptions import BusinessError
from src.core.qdrant import QdrantClientManager

# 创建 FastAPI 应用实例
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="基于 Qdrant 的多租户 RAG 集合管理后端",
    docs_url="/docs",
    redoc_url="/redoc",
)

# 注册 CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载 API 路由
app.include_router(api_v1_router)


@app.exception_handler(BusinessError)
async def business_error_handler(_, exc: BusinessError):
    """统一业务异常返回格式"""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "code": exc.status_code},
    )


@app.on_event("startup")
async def startup_event():
    """
    应用启动事件：
    1. 预热 Qdrant 客户端连接
    2. 打印一次健康检查结果，方便排查
    """
    try:
        health = QdrantClientManager.health_check()
        print(f"[startup] Qdrant 健康检查通过：{health}")
    except Exception as exc:
        # 连接失败不阻断启动，但打印警告；首次请求时会再次尝试
        print(f"[startup] Qdrant 健康检查失败（不影响启动）：{exc}")


@app.get("/")
async def root():
    """根路径提示"""
    return {
        "message": "XY RAG backend is running",
        "docs": "/docs",
        "api": "/api/v1",
    }
