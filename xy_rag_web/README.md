# XY RAG 前端

XY RAG 多租户向量库管理系统的前端界面，基于 **React 18 + Vite + Tailwind CSS + react-jsonschema-form (RJSF)** 构建。

## 功能概览

- **概览页**：展示后端与 Qdrant 连接健康状态。
- **集合管理**：
  - 列表查看所有 collection
  - 按租户 / 关键字搜索过滤
  - 创建集合：选择数据类型自动回填默认 Qdrant 配置，并可通过 RJSF 表单细粒度编辑
  - 编辑 / 删除集合
- **数据类型**：预定义向量模板，用于创建集合时一键套用默认参数。

## 技术栈

| 技术 | 说明 |
|------|------|
| React 18 | 视图层 |
| Vite 6 | 构建与开发服务器 |
| Tailwind CSS 3 | 原子化样式 |
| react-router-dom 6 | 单页路由 |
| RJSF 5 | 由后端 JSON Schema 动态渲染表单 |
| lucide-react | 图标库 |

## 安装与启动

确保后端已启动（`uvicorn src.main:app --host 127.0.0.1 --port 8000` 或 `python main.py`）。

```bash
cd xy_rag_web
npm install
npm run dev
```

前端默认运行在 `http://localhost:5173`，并通过 Vite 代理将 `/api/*` 请求转发到 `http://127.0.0.1:8000`。

## 构建

```bash
npm run build
```

产物位于 `dist/` 目录。
