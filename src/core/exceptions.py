"""
xy_rag 业务异常定义

- 统一后端可预测错误的结构与 HTTP 状态码映射
- 方便前端捕获并给出友好的中文提示
"""

from fastapi import HTTPException, status


class BusinessError(HTTPException):
    """基础业务异常，继承自 FastAPI HTTPException"""
    pass


class TenantError(BusinessError):
    """租户相关错误：名称非法、越权等"""
    def __init__(self, detail: str = "租户参数错误"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class CollectionNameError(BusinessError):
    """集合名称校验失败"""
    def __init__(self, detail: str = "集合名称不合法"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class CollectionNotFoundError(BusinessError):
    """集合不存在"""
    def __init__(self, detail: str = "集合不存在"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class DataTypeNotFoundError(BusinessError):
    """数据类型不存在"""
    def __init__(self, detail: str = "数据类型不存在"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class QdrantConnectionError(BusinessError):
    """Qdrant 连接异常"""
    def __init__(self, detail: str = "无法连接 Qdrant 服务"):
        super().__init__(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=detail)
