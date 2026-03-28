from ddgs import DDGS

def search_claim(claim: str, max_results: int = 3) -> list[dict]:
    """Search DuckDuckGo for evidence related to a claim."""
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(claim, max_results=max_results))
        evidence = []
        for r in results:
            evidence.append({
                "url": r.get("href", r.get("link", "")),
                "title": r.get("title", ""),
                "snippet": r.get("body", r.get("snippet", "")),
            })
        return evidence
    except Exception as e:
        print(f"Search error for claim '{claim[:50]}...': {e}")
        return []

def search_all_claims(claims: list[str]) -> dict[int, list[dict]]:
    """Search evidence for all claims. Returns dict mapping claim index to evidence list."""
    results = {}
    for i, claim in enumerate(claims):
        results[i] = search_claim(claim)
    return results