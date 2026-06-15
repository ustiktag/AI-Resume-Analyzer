import re
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(title="AI Resume Analyzer", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

REQUIRED_SECTIONS = ["skills", "experience", "education", "projects"]
ACTION_VERBS = ["built", "created", "improved", "optimized", "developed"]


class ResumeRequest(BaseModel):
    text: str = Field(..., min_length=1)


@app.get("/")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "AI Resume Analyzer"}


@app.post("/analyze")
def analyze(payload: ResumeRequest) -> dict[str, Any]:
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Resume text is required.")
    return analyze_resume(text)


def analyze_resume(text: str) -> dict[str, Any]:
    lower = text.lower()
    words = re.findall(r"\b[\w+-]+\b", text)
    bullet_count = len(re.findall(r"(?m)^\s*[-*•]\s+", text))
    has_email = bool(re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text))
    has_phone = bool(re.search(r"(\+?\d[\d\s().-]{7,}\d)", text))
    sections_found = [section.title() for section in REQUIRED_SECTIONS if section in lower]
    verbs_found = [verb for verb in ACTION_VERBS if re.search(rf"\b{verb}\b", lower)]

    strengths: list[str] = []
    issues: list[str] = []
    recommendations: list[str] = []
    score = 15

    if len(words) >= 120:
        score += 15
        strengths.append("The resume has enough detail for a first-pass screen.")
    else:
        issues.append("The resume is short and may not show enough impact.")
        recommendations.append("Add 2-3 quantified bullets for recent roles or projects.")

    if has_email:
        score += 10
        strengths.append("Contact email is present.")
    else:
        issues.append("No email address was detected.")
        recommendations.append("Add a professional email near the top.")

    if has_phone:
        score += 8
        strengths.append("Phone number is present.")
    else:
        recommendations.append("Add a phone number if recruiters in your market expect it.")

    score += len(sections_found) * 8
    missing_sections = [section.title() for section in REQUIRED_SECTIONS if section.title() not in sections_found]
    if sections_found:
        strengths.append(f"Detected sections: {', '.join(sections_found)}.")
    if missing_sections:
        issues.append(f"Missing common sections: {', '.join(missing_sections)}.")
        recommendations.append("Use clear section headings so ATS and recruiters can scan quickly.")

    if verbs_found:
        score += min(len(verbs_found) * 5, 15)
        strengths.append(f"Uses action verbs such as {', '.join(verbs_found)}.")
    else:
        issues.append("Few strong action verbs were detected.")
        recommendations.append("Start bullets with verbs like built, improved, led, shipped, or optimized.")

    if bullet_count >= 4:
        score += 12
        strengths.append("Bullet formatting makes experience easy to scan.")
    else:
        issues.append("There are not many bullet points.")
        recommendations.append("Convert responsibilities into concise achievement bullets.")

    score = max(0, min(100, score))
    summary = (
        f"Mock AI summary: this resume scores {score}/100. "
        f"It looks strongest in {', '.join(sections_found) if sections_found else 'basic structure'}, "
        "and the next best improvement is to add measurable impact and clearer section coverage."
    )

    return {
        "score": score,
        "strengths": strengths or ["The resume has a usable starting structure."],
        "issues": issues or ["No major structural issues were detected by the rule engine."],
        "recommendations": recommendations or ["Add metrics to make accomplishments more concrete."],
        "summary": summary,
        "metrics": {
            "words": len(words),
            "bullets": bullet_count,
            "sectionsFound": sections_found,
            "actionVerbs": verbs_found,
        },
    }
