from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    token: str
    email: str


class DetectRequest(BaseModel):
    text: str
    title: str | None = None


class ParagraphResult(BaseModel):
    content: str
    ai_score: float
    risk_level: str
    features: dict


class DetectResponse(BaseModel):
    overall_score: float
    risk_level: str
    total_words: int
    total_sentences: int
    paragraphs: list[ParagraphResult]
    feature_summary: dict
    suggestions: list[str]
