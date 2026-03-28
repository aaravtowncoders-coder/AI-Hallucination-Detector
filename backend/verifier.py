import json
import re
from groq import Groq
from config import GROQ_API_KEY, GROQ_MODEL


def verify_claim(claim: str, evidence: list[dict]) -> dict:
    """Verify a single claim against its evidence using Groq LLaMA 3."""
    client = Groq(api_key=GROQ_API_KEY)

    evidence_text = ""
    for i, e in enumerate(evidence, 1):
        evidence_text += f"\nSource {i}: {e.get('title', 'N/A')}\n"
        evidence_text += f"URL: {e.get('url', 'N/A')}\n"
        evidence_text += f"Content: {e.get('snippet', 'N/A')}\n"

    if not evidence_text.strip():
        evidence_text = "No evidence found from web search."

    prompt = f"""You are an expert fact-checker with deep knowledge of science, history, biology, and general facts.

CLAIM TO VERIFY: "{claim}"

EVIDENCE FROM WEB SEARCH:
{evidence_text}

VERIFICATION RULES:
1. Use BOTH your own knowledge AND the evidence to make your decision.
2. If the claim matches well-established scientific or biological facts (even if evidence is weak), mark it TRUE.
3. Only mark FALSE if evidence OR your knowledge clearly shows the claim is wrong.
4. Mark UNCERTAIN only if genuinely unclear or mixed evidence.
5. Mark UNVERIFIABLE only if the claim is completely impossible to verify (e.g. personal opinions, future predictions).
6. Give a HIGH confidence (80-99) when you are sure. Give LOW confidence (30-60) when unsure.
7. Do NOT be overly skeptical. Common scientific facts should be marked TRUE confidently.

EXAMPLES OF CORRECT VERDICTS:
- "Octopuses have three hearts" → TRUE, confidence 97
- "Bananas are botanically berries" → TRUE, confidence 95
- "Honey never spoils" → TRUE, confidence 92
- "The Eiffel Tower is in Berlin" → FALSE, confidence 99
- "Water boils at 100 degrees Celsius at sea level" → TRUE, confidence 99

Respond with ONLY a valid JSON object, no markdown, no extra text:
{{
  "verdict": "TRUE" or "FALSE" or "UNCERTAIN" or "UNVERIFIABLE",
  "confidence": <number 0-100>,
  "reasoning": "<one clear sentence explaining your verdict>",
  "source_stances": [<for each source in order: "SUPPORTS" or "CONTRADICTS" or "NEUTRAL">]
}}"""

    try:
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert fact-checker. You always respond with valid JSON only. You use both your knowledge and provided evidence to verify claims accurately."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            max_tokens=500,
        )

        content = response.choices[0].message.content.strip()

        # Strip markdown code blocks if present
        content = re.sub(r'```json\s*', '', content)
        content = re.sub(r'```\s*', '', content)

        # Parse JSON from response
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())

            verdict = result.get("verdict", "UNCERTAIN").upper()
            if verdict not in ("TRUE", "FALSE", "UNCERTAIN", "UNVERIFIABLE"):
                verdict = "UNCERTAIN"

            confidence = int(result.get("confidence", 50))
            confidence = max(0, min(100, confidence))

            stances = result.get("source_stances", [])

            return {
                "verdict": verdict,
                "confidence": confidence,
                "reasoning": result.get("reasoning", ""),
                "source_stances": stances,
            }

    except Exception as e:
        print(f"Verification error for claim '{claim[:50]}': {e}")

    # Fallback
    return {
        "verdict": "UNCERTAIN",
        "confidence": 50,
        "reasoning": "Could not verify this claim.",
        "source_stances": [],
    }


def verify_all_claims(claims: list[str], evidence_map: dict[int, list[dict]]) -> list[dict]:
    """Verify all claims against their evidence. Returns list of verification results."""
    results = []
    for i, claim in enumerate(claims):
        evidence = evidence_map.get(i, [])
        verification = verify_claim(claim, evidence)

        stances = verification.get("source_stances", [])
        enriched_evidence = []
        for j, e in enumerate(evidence):
            stance = stances[j] if j < len(stances) else "NEUTRAL"
            if stance not in ("SUPPORTS", "CONTRADICTS", "NEUTRAL"):
                stance = "NEUTRAL"
            enriched_evidence.append({**e, "stance": stance})

        results.append({
            "id": i + 1,
            "text": claim,
            "verdict": verification["verdict"],
            "confidence": verification["confidence"],
            "reasoning": verification.get("reasoning", ""),
            "evidence": enriched_evidence,
        })
    return results