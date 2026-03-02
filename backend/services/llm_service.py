import json
import logging

import httpx

from backend.config import settings

logger = logging.getLogger(__name__)

SUGGESTION_PROMPT = """You are a career advisor. Analyze the resume against the job description and provide specific, actionable suggestions to improve the resume for this role.

Resume:
{resume_text}

Job Description:
{job_description}

Provide 3-5 suggestions as a JSON array. Each suggestion should have:
- "category": one of "skills", "experience", "keywords", "formatting", "content"
- "suggestion": specific actionable advice (1-2 sentences)
- "priority": "high", "medium", or "low"

Return ONLY the JSON array, no other text."""


async def generate_suggestions(
    resume_text: str,
    job_description: str,
    model: str | None = None,
) -> list[dict]:
    """Generate resume improvement suggestions using Ollama."""
    model = model or settings.ollama_model

    prompt = SUGGESTION_PROMPT.format(
        resume_text=resume_text[:3000],  # Truncate for context window
        job_description=job_description[:2000],
    )

    timeout = httpx.Timeout(connect=10.0, read=300.0, write=10.0, pool=10.0)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(
                f"{settings.ollama_base_url}/api/generate",
                json={
                    "model": model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {"temperature": 0.3},
                },
            )
            response.raise_for_status()
            result = response.json()

        text = result.get("response", "")
        # Try to parse JSON from the response
        suggestions = _parse_suggestions(text)
        return suggestions

    except httpx.ConnectError:
        logger.warning("Ollama is not available")
        return [{"category": "error", "suggestion": "LLM service is not available. Start Ollama to get suggestions.", "priority": "high"}]
    except httpx.ReadTimeout:
        logger.warning("Ollama request timed out after 300s")
        return [{"category": "error", "suggestion": "Request timed out — the AI model is taking too long. Try again or use a smaller model.", "priority": "high"}]
    except Exception as e:
        logger.error(f"LLM suggestion generation failed: {type(e).__name__}: {e}")
        return [{"category": "error", "suggestion": f"Failed to generate suggestions: {type(e).__name__}: {e}", "priority": "high"}]


async def get_available_models() -> list[str]:
    """Get list of models available in Ollama."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{settings.ollama_base_url}/api/tags")
            response.raise_for_status()
            data = response.json()
        return [m["name"] for m in data.get("models", [])]
    except Exception:
        return []


def _parse_suggestions(text: str) -> list[dict]:
    """Try to parse JSON suggestions from LLM output."""
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try to find JSON array in the text
    import re
    match = re.search(r'\[.*\]', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    # Fallback
    return [{"category": "general", "suggestion": text.strip(), "priority": "medium"}]
