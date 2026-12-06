"""
多租户命名与隔离策略

- 通过 "租户 ID + 数据类型 + 自定义集合名" 三段式前缀保证 collection 名称全局唯一
- Qdrant collection 名仅允许 [a-zA-Z0-9_-]，因此对租户和数据类型进行 slug 化
"""

import re

from src.core.exceptions import TenantError, CollectionNameError


# Qdrant collection 名正则：仅允许字母、数字、下划线、中划线，长度 1-255
QDRANT_NAME_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{1,255}$")

# 三段式分隔符；slug 化处理中已确保不会产生连续双下划线
DELIMITER = "__"


def _slugify(raw: str) -> str:
    """
    将任意字符串转换为 Qdrant 合法的 slug：
    1. 替换所有非法字符为单下划线
    2. 连续下划线压缩为单下划线
    3. 删除首尾下划线/中划线
    4. 保证长度不为空
    """
    if not raw or not raw.strip():
        raise TenantError(detail="租户或集合名不能为空")

    # 第一步：所有非法字符替换为下划线
    slug = re.sub(r"[^a-zA-Z0-9_-]", "_", raw.strip())
    # 第二步：连续下划线合并
    slug = re.sub(r"_+", "_", slug)
    # 第三步：删除首尾下划线与中划线，避免 Qdrant 名首尾非法字符
    slug = slug.strip("_-")

    if not slug:
        raise TenantError(detail=f"无法为 '{raw}' 生成合法 slug")
    return slug


def build_qdrant_collection_name(tenant_id: str, base_name: str, data_type_id: str | None = None) -> str:
    """
    根据租户、数据类型、用户输入集合名生成 Qdrant collection 全名。

    规则：t_{tenant_slug}__{data_type_slug}__{base_slug}
    - 如果未指定数据类型，则使用 custom 占位
    """
    tenant_slug = _slugify(tenant_id)
    base_slug = _slugify(base_name)
    data_type_slug = _slugify(data_type_id) if data_type_id else "custom"

    name = f"t{tenant_slug}{DELIMITER}{data_type_slug}{DELIMITER}{base_slug}"

    if not QDRANT_NAME_PATTERN.match(name):
        raise CollectionNameError(detail=f"生成的集合名 '{name}' 不符合 Qdrant 命名规范")
    if len(name) > 255:
        raise CollectionNameError(detail="生成的集合名超过 255 字符，请缩短租户或集合名")
    return name


def parse_qdrant_collection_name(qdrant_name: str) -> dict:
    """
    从 Qdrant 全名解析租户、数据类型、基础名。
    若格式异常则返回原字符串作为 base_name。
    """
    if not QDRANT_NAME_PATTERN.match(qdrant_name):
        raise CollectionNameError(detail=f"集合名 '{qdrant_name}' 包含非法字符")

    parts = qdrant_name.split(DELIMITER, 2)
    if len(parts) == 3 and parts[0].startswith("t"):
        return {
            "tenant_id": parts[0][1:],
            "data_type_id": parts[1],
            "base_name": parts[2],
        }
    # 兼容非三段式名称（外部导入或历史 collection）
    return {
        "tenant_id": "",
        "data_type_id": "",
        "base_name": qdrant_name,
    }


def get_tenant_prefix(tenant_id: str) -> str:
    """
    返回某租户所有 collection 的公共前缀，用于列表过滤
    """
    return f"t{_slugify(tenant_id)}{DELIMITER}"
