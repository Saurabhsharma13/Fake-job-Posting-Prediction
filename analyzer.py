import json
import os
from groq import Groq

def _get_client():
    return Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are an expert fraud detection specialist focused on identifying fake job postings.
Analyze the given job posting and return ONLY a valid JSON object with this exact structure (no extra text, no markdown):
{
  "verdict": "FAKE" or "SUSPICIOUS" or "LEGITIMATE",
  "risk_level": "HIGH" or "MEDIUM" or "LOW",
  "confidence": <integer 0-100>,
  "red_flags": [<list of specific red flags found, empty list if none>],
  "positive_signals": [<list of legitimate signals found, empty list if none>],
  "explanation": "<detailed explanation in 2-3 sentences>"
}

Common fake job indicators to check:
- Vague or generic job descriptions with no specific requirements
- Unrealistically high salary for little or no experience
- Requests for personal info (SSN, bank details, passport) upfront
- Poor grammar, spelling errors, or unprofessional language
- No company name, address, or verifiable contact info
- Email from free domains (gmail, yahoo) instead of company domain
- Work from home with extremely high pay and zero experience needed
- Asks applicant to pay for training, equipment, or background checks
- Too-good-to-be-true benefits or perks
- Urgency pressure like Apply now, limited spots
- No interview process mentioned

Return ONLY valid JSON, nothing else."""


def analyze_job_posting(job_text: str) -> dict:
    response = _get_client().chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Analyze this job posting:\n\n{job_text}"}
        ],
        temperature=0.1,
        max_tokens=1024,
    )

    raw = response.choices[0].message.content.strip()

    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    return json.loads(raw)
