# AI Checker

AI 文本检测工具 — 检测文本是否由 AI 生成。

## 项目结构

```
ai-checker/
├── frontend/          # React + Tailwind CSS (Vite)
├── backend/           # Python FastAPI
├── README.md
└── docker-compose.yml
```

## 快速启动

### 后端

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:5173，后端运行在 http://localhost:8000。

## API

- `GET  /api/health` — 健康检查
- `POST /api/check`  — 检测文本，请求体 `{ "text": "..." }`
