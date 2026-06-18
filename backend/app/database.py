# -*- coding: utf-8 -*-
import json
from datetime import datetime, timezone

from sqlalchemy import create_engine, Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import sessionmaker, DeclarativeBase

engine = create_engine("sqlite:///ai_checker.db", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(200), unique=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class DetectRecord(Base):
    __tablename__ = "detect_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    title = Column(String(200), default="")
    text_summary = Column(String(200), default="")
    overall_score = Column(Float, default=0.0)
    risk_level = Column(String(20), default="")
    total_words = Column(Integer, default=0)
    total_sentences = Column(Integer, default=0)
    detail_json = Column(Text, default="{}")


Base.metadata.create_all(engine)


def save_record(title: str, text: str, result: dict, user_id: int | None = None) -> DetectRecord:
    summary = text.replace("\n", " ")[:100]
    record = DetectRecord(
        user_id=user_id,
        title=title or "",
        text_summary=summary,
        overall_score=result["overall_score"],
        risk_level=result["risk_level"],
        total_words=result["total_words"],
        total_sentences=result["total_sentences"],
        detail_json=json.dumps(result, ensure_ascii=False),
    )
    with SessionLocal() as session:
        session.add(record)
        session.commit()
        session.refresh(record)
    return record


def get_records(limit: int = 20, user_id: int | None = None) -> list[dict]:
    with SessionLocal() as session:
        q = session.query(DetectRecord)
        if user_id is not None:
            q = q.filter(DetectRecord.user_id == user_id)
        rows = q.order_by(DetectRecord.id.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "created_at": r.created_at.isoformat() + "Z",
            "title": r.title,
            "text_summary": r.text_summary,
            "overall_score": r.overall_score,
            "risk_level": r.risk_level,
            "total_words": r.total_words,
            "total_sentences": r.total_sentences,
            "detail_json": r.detail_json,
        }
        for r in rows
    ]
