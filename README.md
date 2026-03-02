# JobFinder

A local-first job monitoring application that scrapes job listings from LinkedIn and Indeed, matches them against your resume using AI, and provides improvement suggestions via a local LLM.

**No API keys. No cloud. One command to run.**

## Quick Start

```bash
make start
# Open http://localhost:8080
```

## Features

- **Job Scraping** - Automatically scrape LinkedIn, Indeed, Glassdoor, and ZipRecruiter
- **Resume Parsing** - Upload PDF/DOCX resumes with automatic skill extraction
- **AI Matching** - 3-signal match scoring (semantic, skills, keywords) against your resume
- **LLM Suggestions** - Resume improvement tips from a local Ollama model
- **Smart Filters** - Filter by location, status, source, remote, and match score
- **Scheduled Scans** - Set auto-scan intervals for hands-free monitoring
- **Analytics** - Track your job search with visual statistics
- **Dark Mode** - Full dark mode support
- **CSV Export** - Export filtered job data

## Requirements

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- ~4GB disk space (for Ollama model on first run)

## Usage

### Commands

| Command | Description |
|---------|-------------|
| `make start` | Build and start all services |
| `make stop` | Stop all services |
| `make logs` | View live logs |
| `make clean` | Stop and remove all data |
| `make rebuild` | Force rebuild from scratch |

### Workflow

1. **Create a Search Config** - Go to Search page, add a job title + location
2. **Trigger a Scan** - Click "Scan" on your config, or "Scan All" in the header
3. **Upload Your Resume** - Go to Resume page, drag-drop a PDF or DOCX
4. **Compute Matches** - Job cards will show match scores after uploading
5. **Get AI Suggestions** - Open a job detail, click "Get Suggestions"
6. **Track Progress** - Mark jobs as applied/saved, add notes, bookmark favorites

## Architecture

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Python FastAPI + SQLite (aiosqlite)
- **Scraping**: python-jobspy (multi-platform)
- **Matching**: sentence-transformers (all-MiniLM-L6-v2) + TF-IDF
- **LLM**: Ollama (llama3.2:3b) for resume suggestions

```
docker compose up
  ├── app (port 8080) ─── FastAPI + React SPA + SQLite
  └── ollama (port 11434) ─── Local LLM inference
```

## Data

All data is stored locally in Docker volumes:
- `app-data` - SQLite database + uploaded resumes
- `ollama-data` - LLM model weights

Data persists across `make stop` / `make start`. Use `make clean` to wipe everything.
