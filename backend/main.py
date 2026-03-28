import uuid
import time
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import APP_VERSION, MAX_WORDS, MIN_WORDS
from models import AnalyzeRequest, AnalysisResponse, AnalysisStats, ClaimResult, Evidence, HistoryItem
from database import init_db, save_analysis, get_history, get_analysis, delete_analysis, clear_all
from claim_extractor import extract_claims
from searcher import search_all_claims
from verifier import verify_all_claims
from scorer import score_claims

app = FastAPI(title="TruthLens API", version=APP_VERSION)

# CORS — allow all origins during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok", "version": APP_VERSION}


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze(request: AnalyzeRequest):
    text = request.text.strip()
    word_count = len(text.split())

    if word_count < MIN_WORDS:
        raise HTTPException(
            status_code=400,
            detail=f"Please paste a longer AI response (minimum {MIN_WORDS} words, got {word_count})."
        )

    # Truncate if too long
    if word_count > MAX_WORDS:
        words = text.split()[:MAX_WORDS]
        text = " ".join(words)
        word_count = MAX_WORDS

    start_time = time.time()

    try:
        # Step 1: Extract claims
        claims = extract_claims(text)
        if not claims:
            raise HTTPException(status_code=400, detail="No verifiable claims found in the text.")

        # Step 2: Search evidence for each claim
        evidence_map = search_all_claims(claims)

        # Step 3: Verify each claim against evidence
        verified_claims = verify_all_claims(claims, evidence_map)

        # Step 4: Calculate overall score
        overall_score, verdict_label, stats = score_claims(verified_claims)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Analysis failed: {str(e)}")

    elapsed = round(time.time() - start_time, 1)

    # Build response
    analysis_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    input_preview = text[:100] + ("..." if len(text) > 100 else "")

    claim_results = []
    for c in verified_claims:
        evidence_list = [
            Evidence(url=e["url"], title=e["title"], snippet=e["snippet"], stance=e["stance"])
            for e in c.get("evidence", [])
        ]
        claim_results.append(ClaimResult(
            id=c["id"],
            text=c["text"],
            verdict=c["verdict"],
            confidence=c["confidence"],
            reasoning=c.get("reasoning", ""),
            evidence=evidence_list,
        ))

    analysis_stats = AnalysisStats(
        total_claims=stats["total_claims"],
        true_count=stats["true_count"],
        false_count=stats["false_count"],
        uncertain_count=stats["uncertain_count"],
        unverifiable_count=stats.get("unverifiable_count", 0),
        analysis_time_seconds=elapsed,
    )

    result = AnalysisResponse(
        id=analysis_id,
        overall_score=overall_score,
        verdict=verdict_label,
        claims=claim_results,
        stats=analysis_stats,
        input_preview=input_preview,
        word_count=word_count,
        created_at=created_at,
    )

    # Step 5: Save to database
    save_analysis(analysis_id, text, result.model_dump(), overall_score, created_at)

    return result


@app.get("/history", response_model=list[HistoryItem])
def list_history():
    return get_history()


@app.get("/history/{analysis_id}")
def get_history_item(analysis_id: str):
    result = get_analysis(analysis_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return result


@app.delete("/history/{analysis_id}")
def delete_history_item(analysis_id: str):
    deleted = delete_analysis(analysis_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return {"deleted": True}


@app.delete("/history")
def clear_history():
    clear_all()
    return {"cleared": True}
