# -*- coding: utf-8 -*-
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from app.analyzer import analyze_text
from app.auth import hash_password, verify_password, create_token, get_current_user_id, require_user
from app.database import SessionLocal, User, save_record, get_records
from app.models import (
    RegisterRequest, LoginRequest, AuthResponse,
    DetectRequest, DetectResponse,
)

app = FastAPI(title="AI Checker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/register", response_model=AuthResponse)
def register(req: RegisterRequest):
    with SessionLocal() as session:
        exists = session.execute(
            select(User).where(User.email == req.email)
        ).scalar_one_or_none()
        if exists:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="该邮箱已注册")
        user = User(email=req.email, hashed_password=hash_password(req.password))
        session.add(user)
        session.commit()
        session.refresh(user)
        token = create_token(user.id, user.email)
    return AuthResponse(token=token, email=req.email)


@app.post("/api/login", response_model=AuthResponse)
def login(req: LoginRequest):
    with SessionLocal() as session:
        user = session.execute(
            select(User).where(User.email == req.email)
        ).scalar_one_or_none()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="邮箱或密码错误")
    token = create_token(user.id, user.email)
    return AuthResponse(token=token, email=user.email)


@app.post("/api/detect", response_model=DetectResponse)
def detect(req: DetectRequest, user_id: int = Depends(require_user)):
    text = req.text.strip()
    if not text:
        return DetectResponse(
            overall_score=0.0,
            risk_level="低风险",
            total_words=0,
            total_sentences=0,
            paragraphs=[],
            feature_summary={},
            suggestions=["未提供有效文本。"],
        )

    result = analyze_text(text)
    save_record(req.title or "", text, result, user_id=user_id)
    return DetectResponse(**result)


@app.get("/api/history")
def history(limit: int = 20, user_id: int = Depends(require_user)):
    return get_records(limit, user_id=user_id)
