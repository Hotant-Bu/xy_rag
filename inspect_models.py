import json
from qdrant_client.http.models import (
    CreateCollection,
    VectorParams,
    HnswConfigDiff,
    OptimizersConfigDiff,
    WalConfigDiff,
    SparseVectorParams,
    ScalarQuantization,
    ProductQuantization,
    BinaryQuantization,
    QuantizationConfig,
)

items = {
    "CreateCollection": CreateCollection,
    "VectorParams": VectorParams,
    "HnswConfigDiff": HnswConfigDiff,
    "OptimizersConfigDiff": OptimizersConfigDiff,
    "WalConfigDiff": WalConfigDiff,
    "SparseVectorParams": SparseVectorParams,
    "ScalarQuantization": ScalarQuantization,
    "ProductQuantization": ProductQuantization,
    "BinaryQuantization": BinaryQuantization,
    "QuantizationConfig": QuantizationConfig,
}

result = {}
for name, cls in items.items():
    try:
        result[name] = cls.model_json_schema()
    except Exception as e:
        result[name] = {"error": str(e)}

with open("qdrant_model_schemas.json", "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)

print("已保存到 qdrant_model_schemas.json")
