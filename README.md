# AI Resume Analyzer

![Language](https://img.shields.io/badge/language-TypeScript%20%2B%20Python-blue)
![Status](https://img.shields.io/badge/status-MVP-success)
![License](https://img.shields.io/badge/license-MIT-green)
![Portfolio](https://img.shields.io/badge/portfolio-ready-purple)

A full-stack resume analyzer that gives structured feedback without using any paid AI API. The backend is a FastAPI rule engine and the frontend is a Vite React interface.

## Features

| Feature | Details |
| --- | --- |
| Resume input | Paste resume text into a large editor |
| Rule-based scoring | Checks length, contact info, sections, action verbs, and bullets |
| Mock AI summary | Human-readable summary generated locally |
| Recommendation lists | Strengths, issues, and next steps |
| Sample data | `data/sample_resume.txt` is ready for demos |

## Tech stack

- React + TypeScript + Vite
- FastAPI + Pydantic
- No external AI dependency

## Folder structure

```text
frontend/       React app
backend/app/    FastAPI service
data/           sample resume text
screenshots/    screenshot placeholders
```

## Run locally

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at `http://localhost:5173`.

## Connecting a real AI API later

Add a separate service function in `backend/app/main.py` that calls your AI provider only after explicit user consent and after loading the key from environment variables. Keep the existing rule-based analyzer as a fallback so the app remains demoable without secrets.

## Ideas for improvement

- Upload PDF or DOCX resumes and extract text safely.
- Add job-description matching.
- Export the analysis as PDF.
- Add tests for the scoring rules.

## GitHub Portfolio Notes

Demonstrates full-stack wiring, API design, validation, rule-based AI fallback thinking, and a practical product workflow.
