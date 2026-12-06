"""
xy_rag 全局配置层

- 通过 pydantic-settings 从 .env 文件与环境变量读取配置
- 支持 Qdrant 连接、CORS、数据类型配置路径等关键配置项
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    项目运行所需的所有环境相关配置。
    读取优先级：环境变量 > .env 文件 > 默认值
    """

    # 应用元信息
    app_name: str = "XY RAG 多租户向量库管理系统"
    app_version: str = "0.1.0"
    debug: bool = False

    # Qdrant 连接参数
    qdrant_host: str = "127.0.0.1"
    qdrant_port: int = 6333
    qdrant_api_key: str | None = None
    qdrant_timeout: int = 30
    qdrant_prefer_grpc: bool = False
    qdrant_grpc_port: int = 6334

    # 跨域配置：开发环境默认放行前端 Vite 地址
    # 多个 origin 使用英文逗号分隔
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # 数据类型配置文件路径（相对项目根目录）
    data_types_file: str = "config/data_types.json"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",  # 允许 .env 中存在其它不相关变量
    )

    @property
    def cors_origin_list(self) -> list[str]:
        """
        将 CORS_ORIGINS 字符串解析为列表，便于 FastAPI 使用
        """
        if not self.cors_origins:
            return []
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


# 全局配置单例，首次导入时即完成解析
settings = Settings()
