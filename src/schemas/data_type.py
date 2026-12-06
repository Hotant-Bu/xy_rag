"""
数据类型（DataType）相关 Pydantic 模型

- 数据类型是对业务语义的抽象，如"文本 Embedding 768"、"图像 CLIP 512"
- 每个数据类型可绑定默认的 Qdrant vector/sparse 配置，
  方便管理员在创建集合时一键套用
"""

from pydantic import BaseModel, Field


class DataType(BaseModel):
    """
    数据类型完整模型，用于返回与持久化。
    """
    id: str = Field(..., description="数据类型唯一标识，如 text_embedding_768", min_length=1)
    label: str = Field(..., description="前端展示名称", min_length=1)
    description: str | None = Field(default=None, description="数据类型说明")
    vector_size: int | None = Field(default=None, ge=1, description="稠密向量维度，稀疏向量可不填")
    distance: str | None = Field(default="Cosine", description="距离函数：Cosine / Euclid / Dot / Manhattan")
    default_params: dict = Field(default_factory=dict, description="创建集合时自动填充的 Qdrant 配置片段")


class DataTypeCreate(BaseModel):
    """创建数据类型请求"""
    id: str = Field(..., min_length=1)
    label: str = Field(..., min_length=1)
    description: str | None = None
    vector_size: int | None = Field(default=None, ge=1)
    distance: str | None = "Cosine"
    default_params: dict = Field(default_factory=dict)


class DataTypeUpdate(BaseModel):
    """更新数据类型请求：id 不可修改"""
    label: str | None = Field(default=None, min_length=1)
    description: str | None = None
    vector_size: int | None = Field(default=None, ge=1)
    distance: str | None = None
    default_params: dict | None = None
