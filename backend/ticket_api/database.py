import psycopg
from fastapi import HTTPException
from psycopg.rows import dict_row

from ticket_api.config import settings


def connect() -> psycopg.Connection:
    if not settings.supabase_db_url:
        raise HTTPException(status_code=503, detail="The ticket database is not configured")
    try:
        return psycopg.connect(settings.supabase_db_url, row_factory=dict_row)
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail="Could not connect to the ticket database") from exc
