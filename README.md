# JobFinder

A job monitoring application that scrapes job listings from LinkedIn, Indeed, Glassdoor, and ZipRecruiter, matches them against your resume using AI, and provides improvement suggestions powered by Groq's Llama 3.3 70B.

**One container. Free AI. Quick setup.**

## Quick Start

1. Get a free Groq API key at [console.groq.com](https://console.groq.com)
2. Copy the env file and add your key:
   ```bash
   cp .env.example .env
   # Edit .env and set GROQ_API_KEY=gsk_...
   ```
3. Start the app:
   ```bash
   make start
   # Open http://localhost:8080
   ```

## Features

- **Job Scraping** - Automatically scrape LinkedIn, Indeed, Glassdoor, and ZipRecruiter
- **Resume Parsing** - Upload PDF/DOCX resumes with automatic skill extraction
- **AI Matching** - 3-signal match scoring (semantic, skills, keywords) against your resume
- **AI Suggestions** - Resume improvement tips powered by Groq (Llama 3.3 70B)
- **Smart Filters** - Filter by location, status, source, remote, and match score
- **Scheduled Scans** - Set auto-scan intervals for hands-free monitoring
- **Analytics** - Track your job search with visual statistics
- **Dark Mode** - Full dark mode support
- **CSV Export** - Export filtered job data

## Requirements

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- A free [Groq API key](https://console.groq.com) (no credit card required)

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GROQ_API_KEY` | *(required)* | Your Groq API key |
| `APP_PORT` | `8080` | Port to expose the app on |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Groq model to use for suggestions |

## Usage

### Commands

| Command | Description |
|---------|-------------|
| `make start` | Build and start the app |
| `make stop` | Stop the app |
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
- **LLM**: Groq API (Llama 3.3 70B) for resume suggestions

```
docker compose up
  └── app (port 8080) ─── FastAPI + React SPA + SQLite + Groq API
```

## Data

All data is stored locally in a Docker volume:
- `app-data` - SQLite database + uploaded resumes

Data persists across `make stop` / `make start`. Use `make clean` to wipe everything.
