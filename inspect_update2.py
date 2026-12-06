from qdrant_client.http.models import UpdateCollection
import json
print(json.dumps(UpdateCollection.model_json_schema(), indent=2, ensure_ascii=False)[:6000])
