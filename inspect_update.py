import json
from qdrant_client.http.models import UpdateCollection, CollectionParamsDiff, VectorParamsDiff
for cls in [UpdateCollection, CollectionParamsDiff, VectorParamsDiff]:
    name = getattr(cls, "__name__", str(cls))
    print(f"=== {name}")
    try:
        print(json.dumps(cls.model_json_schema(), indent=2, ensure_ascii=False)[:6000])
    except Exception as e:
        print(e)
    print()
