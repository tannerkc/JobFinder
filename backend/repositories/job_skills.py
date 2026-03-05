from datetime import datetime, timezone

import aiosqlite


async def batch_insert_skills(
    db: aiosqlite.Connection, job_id: str, skills: list[dict],
) -> int:
    """Insert extracted skills for a job. Skips duplicates. Returns count inserted."""
    now = datetime.now(timezone.utc).isoformat()
    inserted = 0
    for s in skills:
        try:
            await db.execute(
                "INSERT INTO job_skills (job_id, skill, category, extracted_at) VALUES (?, ?, ?, ?)",
                [job_id, s["skill"], s.get("category"), now],
            )
            inserted += 1
        except aiosqlite.IntegrityError:
            pass
    await db.commit()
    return inserted


async def get_skill_demand(
    db: aiosqlite.Connection,
    search_config_id: int | None = None,
    limit: int = 50,
) -> tuple[list[dict], int]:
    """Get skill demand counts. Returns (skill_rows, total_jobs_with_skills)."""
    if search_config_id:
        count_cursor = await db.execute(
            """SELECT COUNT(DISTINCT js.job_id) FROM job_skills js
            INNER JOIN jobs j ON js.job_id = j.id
            WHERE j.search_config_id = ?""",
            [search_config_id],
        )
        total = (await count_cursor.fetchone())[0]

        cursor = await db.execute(
            """SELECT js.skill, js.category, COUNT(DISTINCT js.job_id) as job_count
            FROM job_skills js
            INNER JOIN jobs j ON js.job_id = j.id
            WHERE j.search_config_id = ?
            GROUP BY LOWER(js.skill)
            ORDER BY job_count DESC
            LIMIT ?""",
            [search_config_id, limit],
        )
    else:
        count_cursor = await db.execute(
            "SELECT COUNT(DISTINCT job_id) FROM job_skills"
        )
        total = (await count_cursor.fetchone())[0]

        cursor = await db.execute(
            """SELECT skill, category, COUNT(DISTINCT job_id) as job_count
            FROM job_skills
            GROUP BY LOWER(skill)
            ORDER BY job_count DESC
            LIMIT ?""",
            [limit],
        )

    rows = await cursor.fetchall()
    return [dict(r) for r in rows], total


async def get_skill_trends(
    db: aiosqlite.Connection,
    skills: list[str],
    search_config_id: int | None = None,
) -> list[dict]:
    """Get demand counts for specific skills."""
    if not skills:
        return []

    placeholders = ",".join("LOWER(?)" for _ in skills)

    if search_config_id:
        cursor = await db.execute(
            f"""SELECT js.skill, COUNT(DISTINCT js.job_id) as job_count
            FROM job_skills js
            INNER JOIN jobs j ON js.job_id = j.id
            WHERE LOWER(js.skill) IN ({placeholders}) AND j.search_config_id = ?
            GROUP BY LOWER(js.skill)
            ORDER BY job_count DESC""",
            skills + [search_config_id],
        )
    else:
        cursor = await db.execute(
            f"""SELECT skill, COUNT(DISTINCT job_id) as job_count
            FROM job_skills
            WHERE LOWER(skill) IN ({placeholders})
            GROUP BY LOWER(skill)
            ORDER BY job_count DESC""",
            skills,
        )

    return [dict(r) for r in await cursor.fetchall()]


async def get_total_jobs_count(
    db: aiosqlite.Connection,
    search_config_id: int | None = None,
) -> int:
    """Get total number of jobs (with descriptions) for percentage calculations."""
    if search_config_id:
        cursor = await db.execute(
            "SELECT COUNT(*) FROM jobs WHERE search_config_id = ? AND description IS NOT NULL",
            [search_config_id],
        )
    else:
        cursor = await db.execute(
            "SELECT COUNT(*) FROM jobs WHERE description IS NOT NULL"
        )
    return (await cursor.fetchone())[0]


async def get_jobs_needing_extraction(
    db: aiosqlite.Connection,
    search_config_id: int | None = None,
) -> list[dict]:
    """Get jobs that have descriptions but no extracted skills yet."""
    if search_config_id:
        cursor = await db.execute(
            """SELECT j.id, j.description FROM jobs j
            LEFT JOIN job_skills js ON j.id = js.job_id
            WHERE j.description IS NOT NULL
            AND j.search_config_id = ?
            AND js.id IS NULL""",
            [search_config_id],
        )
    else:
        cursor = await db.execute(
            """SELECT j.id, j.description FROM jobs j
            LEFT JOIN job_skills js ON j.id = js.job_id
            WHERE j.description IS NOT NULL
            AND js.id IS NULL"""
        )
    return [dict(r) for r in await cursor.fetchall()]
