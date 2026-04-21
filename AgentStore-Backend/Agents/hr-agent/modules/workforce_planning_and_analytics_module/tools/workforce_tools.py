import os
from typing import List, Dict, Any

from dotenv import load_dotenv

try:
    from pyairtable import Api
except ImportError:
    Api = None


load_dotenv()

AIRTABLE_API_KEY = os.getenv("AIRTABLE_API_KEY")
AIRTABLE_BASE_ID = os.getenv("AIRTABLE_BASE_ID")
AIRTABLE_EMPLOYEES_TABLE_ID = os.getenv("AIRTABLE_EMPLOYEES_TABLE_ID")


def get_all_employees_data() -> List[Dict[str, Any]]:
    """
    Retrieve all employee records from the configured Airtable employees table.

    Requires the optional dependency `pyairtable` to be installed.
    """

    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable Compensation Benchmark internal data loading."
        )

    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_EMPLOYEES_TABLE_ID)
    return table.all()
