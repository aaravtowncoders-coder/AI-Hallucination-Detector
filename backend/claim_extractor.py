import json
import re
from groq import Groq  # type: ignore
from config import GROQ_API_KEY, GROQ_MODEL, MAX_CLAIMS  # type: ignore


def extract_claims(text: str) -> list[str]:
    """Extract verifiable factual claims from the given text using Groq LLaMA 3."""
    client = Groq(api_key=GROQ_API_KEY)

    prompt = f"""Extract all specific, verifiable factual claims from the following text. 
Return ONLY a JSON array of strings — no explanation, no markdown, just the JSON array.
Only include checkable facts (dates, numbers, names, events, locations, statistics).
Ignore opinions, subjective statements, and vague claims.
Maximum {MAX_CLAIMS} claims.

Text:
\"\"\"
{text}
\"\"\"

Return format: ["claim 1", "claim 2", ...]"""

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        max_tokens=1500,
    )

    content = response.choices[0].message.content.strip()

    # Try to parse JSON from the response
    # Handle cases where the model wraps in markdown code blocks
    json_match = re.search(r'\[.*\]', content, re.DOTALL)
    if json_match:
        try:
            claims = json.loads(json_match.group())
            if isinstance(claims, list):
                return [str(c) for c in claims[: int(MAX_CLAIMS)]]  # type: ignore
        except json.JSONDecodeError:
            pass

    # Fallback: split by newlines if JSON parsing fails
    lines = [line.strip().strip('-').strip('•').strip('"').strip() 
             for line in content.split('\n') if line.strip()]
    return lines[: int(MAX_CLAIMS)]  # type: ignore
