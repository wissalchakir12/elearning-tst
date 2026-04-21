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
AIRTABLE_EMPLOYEES_TABLE_ID = os.getenv("AIRTABLE_EMPLOYEES_TABLE_ID")


def get_all_employees() -> List[Dict[str, Any]]:
    """
    Get all employees from the Airtable database.

    Returns:
        list[dict]: A list of dictionaries, each representing an employee.
    """
    if Api is None:
        raise RuntimeError(
            "pyairtable is not installed. Install it with `pip install pyairtable` "
            "to enable payroll and benefits employee data."
        )
    api = Api(AIRTABLE_API_KEY)
    employees = api.table(AIRTABLE_BASE_ID, AIRTABLE_EMPLOYEES_TABLE_ID).all()
    return employees
