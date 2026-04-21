"""
Airtable: get all properties for transaction context
"""

import os
from pathlib import Path
from dotenv import load_dotenv
from pyairtable import Api


AIRTABLE_API_KEY = os.getenv("AIRTABLE_API_KEY")
AIRTABLE_BASE_ID = os.getenv("AIRTABLE_BASE_ID")
AIRTABLE_PROPERTY_DATA_TABLE_ID = os.getenv("AIRTABLE_PROPERTY_DATA_TABLE_ID")


def get_all_properties() -> list[dict]:
    """Return all records from the property data table."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_PROPERTY_DATA_TABLE_ID)
    return table.all()
