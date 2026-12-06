"""
数据类型服务

- 从 JSON 配置文件加载预定义数据类型
- 提供 CRUD 能力（内存 + 持久化），供集合创建时快速套用默认向量参数
- 无外部数据库依赖，部署简单；生产环境可按需替换为数据库/Redis
"""

import json
from datetime import datetime
from pathlib import Path
from threading import Lock

from src.core.config import settings
from src.core.exceptions import DataTypeNotFoundError
from src.schemas.data_type import DataType, DataTypeCreate, DataTypeUpdate


class DataTypeService:
    """
    数据类型管理服务，线程安全地读写本地 JSON 配置。
    """

    def __init__(self, file_path: str | None = None):
        self._file_path = Path(file_path or settings.data_types_file)
        self._data: dict[str, DataType] = {}
        self._lock = Lock()
        self._load()

    def _load(self) -> None:
        """从 JSON 文件加载数据类型，文件不存在时初始化为空"""
        if not self._file_path.exists():
            self._file_path.parent.mkdir(parents=True, exist_ok=True)
            self._save()  # 创建空文件
            return

        try:
            raw = json.loads(self._file_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise DataTypeNotFoundError(
                detail=f"数据类型配置文件解析失败：{self._file_path}，错误：{exc}"
            ) from exc

        types_list = raw.get("types", [])
        for item in types_list:
            dt = DataType(**item)
            self._data[dt.id] = dt

    def _save(self) -> None:
        """将当前数据类型写回 JSON 文件"""
        self._file_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "types": [dt.model_dump(mode="json") for dt in self._data.values()],
            "updated_at": datetime.utcnow().isoformat(),
        }
        self._file_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    def list_types(self) -> list[DataType]:
        """返回全部数据类型"""
        with self._lock:
            return list(self._data.values())

    def get(self, data_type_id: str) -> DataType | None:
        """根据 ID 获取数据类型，不存在返回 None"""
        with self._lock:
            return self._data.get(data_type_id)

    def get_or_raise(self, data_type_id: str) -> DataType:
        """根据 ID 获取数据类型，不存在抛出业务异常"""
        dt = self.get(data_type_id)
        if not dt:
            raise DataTypeNotFoundError(detail=f"数据类型 '{data_type_id}' 不存在")
        return dt

    def create(self, data: DataTypeCreate) -> DataType:
        """新增数据类型"""
        with self._lock:
            if data.id in self._data:
                raise DataTypeNotFoundError(detail=f"数据类型 '{data.id}' 已存在")
            dt = DataType(**data.model_dump())
            self._data[dt.id] = dt
            self._save()
        return dt

    def update(self, data_type_id: str, data: DataTypeUpdate) -> DataType:
        """更新数据类型，id 不可变"""
        with self._lock:
            if data_type_id not in self._data:
                raise DataTypeNotFoundError(detail=f"数据类型 '{data_type_id}' 不存在")
            old = self._data[data_type_id]
            update_dict = data.model_dump(exclude_unset=True)
            merged = old.model_dump()
            merged.update(update_dict)
            dt = DataType(**merged)
            self._data[data_type_id] = dt
            self._save()
        return dt

    def delete(self, data_type_id: str) -> None:
        """删除数据类型"""
        with self._lock:
            if data_type_id not in self._data:
                raise DataTypeNotFoundError(detail=f"数据类型 '{data_type_id}' 不存在")
            self._data.pop(data_type_id)
            self._save()
