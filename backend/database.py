import aiosqlite
from pathlib import Path
from contextlib import asynccontextmanager

from backend.config import settings

_db_path = settings.database_path
_schema_path = Path(__file__).parent / "schema.sql"


async def init_db():
    """Initialize the database with schema."""
    from backend.migrations import run_migrations
    async with aiosqlite.connect(_db_path) as db:
        await db.execute("PRAGMA journal_mode=WAL")
        await db.execute("PRAGMA foreign_keys=ON")
        schema = _schema_path.read_text()
        await db.executescript(schema)
        await run_migrations(db)
        await db.commit()


@asynccontextmanager
async def get_db():
    """Get a database connection as an async context manager."""
    db = await aiosqlite.connect(_db_path)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA foreign_keys=ON")
    try:
        yield db
    finally:
        await db.close()
