"""Schemas for AI research endpoints."""

import json
from pydantic import BaseModel, Field, field_validator, model_validator
from typing import Optional, List, Dict, Any
from datetime import datetime


class ResearchMemoRequest(BaseModel):
    instrument_id: str = Field(..., min_length=1, max_length=64, description="Instrument identifier")
    market_context: str = Field(..., min_length=1, max_length=8000, description="Current market observations")
    research_question: str = Field(..., min_length=1, max_length=2000, description="Question to investigate")
    evidence_classification: str = Field(
        default="HYPOTHESIS",
        pattern="^(FACT|ESTIMATE|HYPOTHESIS|MODEL_OUTPUT|UNKNOWN)$",
        description="Evidence label for the output",
    )


class ResearchMemoResponse(BaseModel):
    memo_id: str
    instrument_id: str
    title: str
    executive_summary: str
    bull_case: str
    base_case: str
    bear_case: str
    invalidation_conditions: List[str]
    confidence: str = Field(..., pattern="^(low|medium|high)$")
    evidence_classification: str
    sources: List[str]
    generated_at: datetime
    model_used: str
    research_only: bool = True
    not_financial_advice: bool = True
    human_review_required: bool = True


class SignalRequest(BaseModel):
    instrument_id: str
    strategy_family: str = Field(
        ..., description="trend|mean_reversion|breakout|fundamental|event_driven|risk_management"
    )
    lookback_period: str = Field(default="90d")
    risk_budget: Optional[float] = Field(default=None, description="Max position risk %")
    prices: Optional[List[float]] = Field(
        default=None, description="Historical price series (most recent last)"
    )
    timestamps: Optional[List[str]] = Field(
        default=None, description="ISO timestamps for each price point"
    )


class SignalResponse(BaseModel):
    signal_id: str
    instrument_id: str
    side: Optional[str] = Field(None, pattern="^(BUY|SELL|HOLD)$")
    strength: float = Field(..., ge=0.0, le=1.0, description="Signal confidence 0-1")
    reasoning: str
    evidence_classification: str
    suggested_plan: Optional[dict] = None
    human_review_required: bool = True
    generated_at: datetime
    strategy_family: Optional[str] = None


class SummarizeRequest(BaseModel):
    texts: List[str] = Field(..., min_length=1, max_length=10, description="Texts to summarize")
    topic: str = Field(..., min_length=1, max_length=300, description="Topic area for classification")

    @field_validator("texts")
    @classmethod
    def bound_texts(cls, texts):
        if any(not text.strip() or len(text) > 8000 for text in texts):
            raise ValueError("Each text must be non-empty and at most 8000 characters")
        if sum(len(text) for text in texts) > 16000:
            raise ValueError("Total text length must be at most 16000 characters")
        return texts


class SummarizeResponse(BaseModel):
    summary_id: str
    summary: str
    key_points: List[str]
    evidence_classification: str
    generated_at: datetime
    model_used: str
    research_only: bool = True
    not_financial_advice: bool = True
    human_review_required: bool = True


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    conversation_id: Optional[str] = Field(default=None, max_length=128)
    context: Optional[dict] = None

    @model_validator(mode="after")
    def bound_context(self):
        if self.conversation_id is not None and not self.conversation_id.strip():
            raise ValueError("conversation_id must not be blank")
        if self.context is not None and len(json.dumps(self.context, ensure_ascii=True)) > 16000:
            raise ValueError("context must be at most 16000 serialized characters")
        return self


class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    evidence_classification: str
    sources: List[str] = Field(default_factory=list)
    model_used: str
    research_only: bool = True
    not_financial_advice: bool = True
    human_review_required: bool = True
