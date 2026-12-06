"""
数据类型管理接口

- 数据类型是"业务语义 -> Qdrant 配置模板"的映射
- 管理员可动态增删改，创建集合时一键套用
"""

from fastapi import APIRouter, Depends

from src.api.deps import get_data_type_service
from src.schemas.data_type import DataType, DataTypeCreate, DataTypeUpdate
from src.services.data_type_service import DataTypeService

router = APIRouter(prefix="/data-types", tags=["数据类型"])


@router.get("", response_model=list[DataType])
async def list_data_types(service: DataTypeService = Depends(get_data_type_service)):
    """列出所有数据类型"""
    return service.list_types()


@router.get("/{data_type_id}", response_model=DataType)
async def get_data_type(data_type_id: str, service: DataTypeService = Depends(get_data_type_service)):
    """获取单个数据类型详情"""
    return service.get_or_raise(data_type_id)


@router.post("", response_model=DataType, status_code=201)
async def create_data_type(data: DataTypeCreate, service: DataTypeService = Depends(get_data_type_service)):
    """新增数据类型"""
    return service.create(data)


@router.put("/{data_type_id}", response_model=DataType)
async def update_data_type(
    data_type_id: str,
    data: DataTypeUpdate,
    service: DataTypeService = Depends(get_data_type_service),
):
    """更新数据类型"""
    return service.update(data_type_id, data)


@router.delete("/{data_type_id}", status_code=204)
async def delete_data_type(data_type_id: str, service: DataTypeService = Depends(get_data_type_service)):
    """删除数据类型"""
    service.delete(data_type_id)
    return None
