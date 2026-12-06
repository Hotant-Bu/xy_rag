"""临时脚本：使用 TestClient 快速定位后端路由错误"""
import traceback

from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

for url in ["/api/v1/health/ready", "/api/v1/data-types"]:
    try:
        resp = client.get(url)
        print(f"[{url}] status={resp.status_code}")
        print(resp.text[:2000])
    except Exception:
        print(f"[{url}] exception:")
        traceback.print_exc()
