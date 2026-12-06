from qdrant_client.http import models as http_models

names = [name for name in dir(http_models) if ('Diff' in name or 'Update' in name or 'CollectionParams' in name or 'VectorParams' in name or 'CreateCollection' in name)]
print(names)
