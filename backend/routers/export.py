import csv
import io

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from backend.database import get_db
from backend.repositories import jobs as jobs_repo

router = APIRouter()


@router.get("/export/jobs")
async def export_jobs(
    status: str | None = None,
    state: str | None = None,
    source: str | None = None,
    is_remote: bool | None = None,
    search: str | None = None,
):
    async with get_db() as db:
        rows, _ = await jobs_repo.get_jobs(
            db, page=1, per_page=10000,
            status=status, state=state, source=source,
            is_remote=is_remote, search=search,
        )

    output = io.StringIO()
    writer = csv.writer(output)
    headers = [
        "Title", "Company", "Location City", "Location State", "Remote",
        "Job Type", "Salary Min", "Salary Max", "Source", "Status",
        "Date Posted", "Date Scraped", "Job URL", "Match Score",
    ]
    writer.writerow(headers)

    for job in rows:
        writer.writerow([
            job.get("title"), job.get("company"),
            job.get("location_city"), job.get("location_state"),
            "Yes" if job.get("is_remote") else "No",
            job.get("job_type"), job.get("salary_min"), job.get("salary_max"),
            job.get("source"), job.get("status"),
            job.get("date_posted"), job.get("date_scraped"),
            job.get("job_url"),
            job.get("match_score"),
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=jobs_export.csv"},
    )
