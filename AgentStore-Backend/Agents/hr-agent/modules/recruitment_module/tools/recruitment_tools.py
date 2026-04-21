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
AIRTABLE_CANDIDATES_TABLE_ID = os.getenv("AIRTABLE_CANDIDATES_TABLE_ID")


def get_all_candidates() -> List[Dict[str, Any]]:
    """
    Get all records from the candidates table.

    Returns:
        A list of dictionaries of records.
    """
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable recruitment candidate data."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_CANDIDATES_TABLE_ID)
    return table.all()


def update_candidate(record_id: str, data: Dict[str, Any]) -> None:
    """
    Update a record in the candidates table.

    Args:
        record_id: The id of the record to update.
        data: A dictionary where keys are field names and values are the data to update.
    """
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable recruitment candidate updates."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_CANDIDATES_TABLE_ID)
    table.update(record_id, data)


def add_candidate(data: Dict[str, Any]) -> None:
    """
    Add a record to the candidates table.

    Args:
        data: A dictionary where keys are field names and values are the data to add.
    """
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable adding candidates."
        )
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_CANDIDATES_TABLE_ID)
    table.create(data)


def read_resume(resume_path: str) -> str:
    """Read and return the content of a resume file (e.g. Markdown)."""
    with open(resume_path, "r", encoding="utf-8") as f:
        return f.read()
