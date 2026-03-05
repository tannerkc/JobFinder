from datetime import datetime, timezone

import aiosqlite

from backend.repositories.base import paginate


async def create_contact(db: aiosqlite.Connection, data: dict) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        """INSERT INTO contacts (name, title, company, email, linkedin_url, relationship, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            data["name"], data.get("title"), data["company"],
            data.get("email"), data.get("linkedin_url"),
            data.get("relationship", "colleague"), data.get("notes"),
            now, now,
        ],
    )
    await db.commit()
    return await _get_contact_by_id(db, cursor.lastrowid)


async def get_contacts(
    db: aiosqlite.Connection,
    page: int = 1,
    per_page: int = 25,
    company: str | None = None,
    relationship: str | None = None,
    search: str | None = None,
) -> tuple[list[dict], int]:
    conditions = []
    params: list = []

    if company:
        conditions.append("LOWER(c.company) = LOWER(?)")
        params.append(company)
    if relationship:
        conditions.append("c.relationship = ?")
        params.append(relationship)
    if search:
        conditions.append("(c.name LIKE ? OR c.company LIKE ? OR c.email LIKE ?)")
        params.extend([f"%{search}%"] * 3)

    where = " AND ".join(conditions) if conditions else "1=1"

    base_query = f"""
        SELECT c.*,
            COUNT(ci.id) as interaction_count,
            MAX(ci.occurred_at) as last_interaction
        FROM contacts c
        LEFT JOIN contact_interactions ci ON c.id = ci.contact_id
        WHERE {where}
        GROUP BY c.id
        ORDER BY c.updated_at DESC
    """
    count_query = f"SELECT COUNT(*) FROM contacts c WHERE {where}"

    rows, total = await paginate(db, base_query, count_query, params, page, per_page)
    return [dict(r) for r in rows], total


async def get_contact(db: aiosqlite.Connection, contact_id: int) -> dict | None:
    return await _get_contact_by_id(db, contact_id)


async def update_contact(db: aiosqlite.Connection, contact_id: int, data: dict) -> dict | None:
    updates = []
    params = []
    for field in ("name", "title", "company", "email", "linkedin_url", "relationship", "notes"):
        if field in data and data[field] is not None:
            updates.append(f"{field} = ?")
            params.append(data[field])

    if not updates:
        return await _get_contact_by_id(db, contact_id)

    updates.append("updated_at = ?")
    params.append(datetime.now(timezone.utc).isoformat())
    params.append(contact_id)

    await db.execute(
        f"UPDATE contacts SET {', '.join(updates)} WHERE id = ?", params
    )
    await db.commit()
    return await _get_contact_by_id(db, contact_id)


async def delete_contact(db: aiosqlite.Connection, contact_id: int) -> bool:
    cursor = await db.execute("DELETE FROM contacts WHERE id = ?", [contact_id])
    await db.commit()
    return cursor.rowcount > 0


async def add_interaction(
    db: aiosqlite.Connection, contact_id: int, interaction_type: str, notes: str | None = None,
) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    cursor = await db.execute(
        """INSERT INTO contact_interactions (contact_id, interaction_type, occurred_at, notes, created_at)
        VALUES (?, ?, ?, ?, ?)""",
        [contact_id, interaction_type, now, notes, now],
    )
    # Update contact's updated_at
    await db.execute(
        "UPDATE contacts SET updated_at = ? WHERE id = ?", [now, contact_id]
    )
    await db.commit()
    int_cursor = await db.execute(
        "SELECT * FROM contact_interactions WHERE id = ?", [cursor.lastrowid]
    )
    return dict(await int_cursor.fetchone())


async def get_interactions(db: aiosqlite.Connection, contact_id: int) -> list[dict]:
    cursor = await db.execute(
        "SELECT * FROM contact_interactions WHERE contact_id = ? ORDER BY occurred_at DESC",
        [contact_id],
    )
    return [dict(r) for r in await cursor.fetchall()]


async def link_contact_to_job(db: aiosqlite.Connection, job_id: str, contact_id: int) -> bool:
    try:
        await db.execute(
            "INSERT INTO job_contacts (job_id, contact_id) VALUES (?, ?)",
            [job_id, contact_id],
        )
        await db.commit()
        return True
    except aiosqlite.IntegrityError:
        return False


async def unlink_contact_from_job(db: aiosqlite.Connection, job_id: str, contact_id: int) -> bool:
    cursor = await db.execute(
        "DELETE FROM job_contacts WHERE job_id = ? AND contact_id = ?",
        [job_id, contact_id],
    )
    await db.commit()
    return cursor.rowcount > 0


async def get_contacts_for_job(db: aiosqlite.Connection, job_id: str) -> list[dict]:
    cursor = await db.execute(
        """SELECT c.*, COUNT(ci.id) as interaction_count, MAX(ci.occurred_at) as last_interaction
        FROM contacts c
        INNER JOIN job_contacts jc ON c.id = jc.contact_id
        LEFT JOIN contact_interactions ci ON c.id = ci.contact_id
        WHERE jc.job_id = ?
        GROUP BY c.id
        ORDER BY c.name""",
        [job_id],
    )
    return [dict(r) for r in await cursor.fetchall()]


async def get_companies_contact_counts(db: aiosqlite.Connection, companies: list[str]) -> dict[str, int]:
    if not companies:
        return {}
    placeholders = ",".join("LOWER(?)" for _ in companies)
    cursor = await db.execute(
        f"SELECT LOWER(company) as company_lower, COUNT(*) as count FROM contacts WHERE LOWER(company) IN ({placeholders}) GROUP BY company_lower",
        companies,
    )
    rows = await cursor.fetchall()
    return {row["company_lower"]: row["count"] for row in rows}


async def _get_contact_by_id(db: aiosqlite.Connection, contact_id: int) -> dict | None:
    cursor = await db.execute(
        """SELECT c.*, COUNT(ci.id) as interaction_count, MAX(ci.occurred_at) as last_interaction
        FROM contacts c
        LEFT JOIN contact_interactions ci ON c.id = ci.contact_id
        WHERE c.id = ?
        GROUP BY c.id""",
        [contact_id],
    )
    row = await cursor.fetchone()
    return dict(row) if row else None
