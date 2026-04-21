"""
Tools for HR Support: get, add, and update tickets via Airtable (optional).
"""
import os
from typing import Any, Dict, List

from dotenv import load_dotenv

try:
    from pyairtable import Api
except ImportError:
    Api = None  # type: ignore[assignment]


load_dotenv()

AIRTABLE_API_KEY = os.getenv("AIRTABLE_API_KEY")
AIRTABLE_BASE_ID = os.getenv("AIRTABLE_BASE_ID")
AIRTABLE_TICKET_TABLE_ID = os.getenv("AIRTABLE_TICKET_TABLE_ID")


def get_all_tickets() -> List[Dict[str, Any]]:
    """Get all ticket records from the Airtable table."""
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable HR support ticket operations."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_TICKET_TABLE_ID)
    return table.all()


def add_ticket(data: Dict[str, Any]) -> None:
    """Add a new ticket with the provided data."""
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable HR support ticket operations."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_TICKET_TABLE_ID)
    table.create(data)


def update_ticket(record_id: str, data: Dict[str, Any]) -> None:
    """Update an existing ticket by its record ID."""
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable HR support ticket operations."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_TICKET_TABLE_ID)
    table.update(record_id, data)
