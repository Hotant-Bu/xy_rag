from qdrant_client.http.models import UpdateCollection
print(UpdateCollection.model_fields.keys())
print(UpdateCollection.model_json_schema().get('properties', {}).keys())
