from pydantic import BaseModel
from typing import List, Optional


class AnalyzeRequest(BaseModel):
    text: str


class Evidence(BaseModel):
    url: str
    title: str
    snippet: str
    stance: str  # SUPPORTS, CONTRADICTS, NEUTRAL


class ClaimResult(BaseModel):
    id: int
    text: str
    verdict: str  # TRUE, FALSE, UNCERTAIN, UNVERIFIABLE
    confidence: int
    reasoning: Optional[str] = None
    evidence: List[Evidence] = []


class AnalysisStats(BaseModel):
    total_claims: int
    true_count: int
    false_count: int
    uncertain_count: int
    unverifiable_count: int
    analysis_time_seconds: float


class AnalysisResponse(BaseModel):
    id: str
    overall_score: float
    verdict: str
    claims: List[ClaimResult]
    stats: AnalysisStats
    input_preview: str
    word_count: int
    created_at: str


class HistoryItem(BaseModel):
    id: str
    input_preview: str
    score: float
    verdict: str
    claim_count: int
    created_at: str
