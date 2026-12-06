import inspect
from qdrant_client import QdrantClient

print(inspect.signature(QdrantClient.create_collection))
print()
print(inspect.signature(QdrantClient.update_collection))
print()
print(inspect.signature(QdrantClient.get_collection))
print()
print(inspect.signature(QdrantClient.delete_collection))
