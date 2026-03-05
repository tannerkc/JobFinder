import aiosqlite


async def run_migrations(db: aiosqlite.Connection) -> None:
    """Idempotent runtime migration for profile support.

    Safe to run on every startup — uses existence checks before any DDL.
    Note: called from init_db() where row_factory is not set, so rows are tuples.
    """
    # 1. Create profiles table if it doesn't exist yet
    cursor = await db.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='profiles'"
    )
    if not await cursor.fetchone():
        await db.execute("""
            CREATE TABLE profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                color TEXT NOT NULL DEFAULT '#6366f1',
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
        """)
        await db.commit()

    # 2. Add profile_id column to each core table if missing
    for table in ("search_configs", "resumes", "jobs"):
        cursor = await db.execute(f"PRAGMA table_info({table})")
        columns = [row[1] for row in await cursor.fetchall()]
        if "profile_id" not in columns:
            await db.execute(
                f"ALTER TABLE {table} ADD COLUMN profile_id INTEGER REFERENCES profiles(id)"
            )
            await db.execute(
                f"CREATE INDEX IF NOT EXISTS idx_{table}_profile ON {table}(profile_id)"
            )
            await db.commit()

    # 3. Add experience_level to search_configs if missing
    cursor = await db.execute("PRAGMA table_info(search_configs)")
    cols = [r[1] for r in await cursor.fetchall()]
    if "experience_level" not in cols:
        await db.execute("ALTER TABLE search_configs ADD COLUMN experience_level TEXT")
        await db.commit()

    # 4. If no profiles exist yet, seed "Default" and backfill existing rows
    cursor = await db.execute("SELECT COUNT(*) FROM profiles")
    count = (await cursor.fetchone())[0]
    if count == 0:
        cursor = await db.execute(
            "INSERT INTO profiles (name, color) VALUES ('Default', '#6366f1')"
        )
        await db.commit()
        default_id = cursor.lastrowid
        for table in ("search_configs", "resumes", "jobs"):
            await db.execute(
                f"UPDATE {table} SET profile_id = ? WHERE profile_id IS NULL",
                [default_id],
            )
        await db.commit()
