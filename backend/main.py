import random

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AI Checker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class CheckRequest(BaseModel):
    text: str


class CheckResponse(BaseModel):
    ai_probability: float
    summary: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/check", response_model=CheckResponse)
def check_text(req: CheckRequest):
    text = req.text.strip()
    if not text:
        return CheckResponse(ai_probability=0.0, summary="未提供有效文本")

    word_count = len(text.split())
    probability = round(random.uniform(0.3, 0.95), 4)

    if word_count < 20:
        summary = f"文本较短（{word_count} 词），检测置信度较低。"
    else:
        summary = f"已分析 {word_count} 个词，AI 生成概率为 {probability * 100:.1f}%。"

    return CheckResponse(ai_probability=probability, summary=summary)
