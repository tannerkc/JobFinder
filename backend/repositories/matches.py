from datetime import datetime, timezone

import aiosqlite


async def upsert_match(db: aiosqlite.Connection, data: dict) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        """INSERT INTO match_results
        (resume_id, job_id, overall_score, embedding_similarity,
         skill_overlap_score, keyword_score, suggestions, computed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(resume_id, job_id) DO UPDATE SET
            overall_score = excluded.overall_score,
            embedding_similarity = excluded.embedding_similarity,
            skill_overlap_score = excluded.skill_overlap_score,
            keyword_score = excluded.keyword_score,
            computed_at = excluded.computed_at""",
        [
            data["resume_id"], data["job_id"], data["overall_score"],
            data["embedding_similarity"], data["skill_overlap_score"],
            data["keyword_score"], data.get("suggestions"), now,
        ],
    )
    await db.commit()
    cursor = await db.execute(
        "SELECT * FROM match_results WHERE resume_id = ? AND job_id = ?",
        [data["resume_id"], data["job_id"]],
    )
    return dict(await cursor.fetchone())


async def upsert_embedding(
    db: aiosqlite.Connection,
    ref_type: str,
    ref_id: str,
    embedding_bytes: bytes,
    model_name: str,
):
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        """INSERT INTO embeddings (ref_type, ref_id, embedding, model_name, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(ref_type, ref_id) DO UPDATE SET
            embedding = excluded.embedding,
            created_at = excluded.created_at""",
        [ref_type, ref_id, embedding_bytes, model_name, now],
    )
    await db.commit()


async def get_embedding(db: aiosqlite.Connection, ref_type: str, ref_id: str) -> bytes | None:
    cursor = await db.execute(
        "SELECT embedding FROM embeddings WHERE ref_type = ? AND ref_id = ?",
        [ref_type, ref_id],
    )
    row = await cursor.fetchone()
    return row["embedding"] if row else None


async def get_all_matches(
    db: aiosqlite.Connection,
    resume_id: int | None = None,
    min_score: float | None = None,
) -> list[dict]:
    conditions = []
    params: list = []
    if resume_id:
        conditions.append("m.resume_id = ?")
        params.append(resume_id)
    if min_score is not None:
        conditions.append("m.overall_score >= ?")
        params.append(min_score)

    where = " AND ".join(conditions) if conditions else "1=1"

    cursor = await db.execute(
        f"""SELECT m.*, j.title, j.company
        FROM match_results m
        JOIN jobs j ON m.job_id = j.id
        WHERE {where}
        ORDER BY m.overall_score DESC""",
        params,
    )
    rows = await cursor.fetchall()
    return [dict(r) for r in rows]


async def get_match(db: aiosqlite.Connection, job_id: str) -> dict | None:
    cursor = await db.execute(
        "SELECT * FROM match_results WHERE job_id = ? ORDER BY computed_at DESC LIMIT 1",
        [job_id],
    )
    row = await cursor.fetchone()
    return dict(row) if row else None
