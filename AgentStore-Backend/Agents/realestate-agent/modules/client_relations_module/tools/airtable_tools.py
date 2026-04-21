"""
Airtable CRUD for properties and client referrals
"""

import os
from pathlib import Path
from dotenv import load_dotenv
from pyairtable import Api


AIRTABLE_API_KEY = os.getenv("AIRTABLE_API_KEY")
AIRTABLE_BASE_ID = os.getenv("AIRTABLE_BASE_ID")
AIRTABLE_PROPERTY_DATA_TABLE_ID = os.getenv("AIRTABLE_PROPERTY_DATA_TABLE_ID")
AIRTBALE_CLIENT_REFERRALS_TABLE_ID = os.getenv("AIRTBALE_CLIENT_REFERRALS_TABLE_ID")


def get_all_properties() -> list[dict]:
    """Return all records from the property data table."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTABLE_PROPERTY_DATA_TABLE_ID)
    return table.all()


def get_all_client_referrals() -> list[dict]:
    """Return all records from the client referrals table."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTBALE_CLIENT_REFERRALS_TABLE_ID)
    return table.all()


def add_client_referral(data: dict):
    """Create a new client referral record."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTBALE_CLIENT_REFERRALS_TABLE_ID)
    table.create(data)


def update_client_referral(record_id: str, data: dict):
    """Update an existing client referral record."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTBALE_CLIENT_REFERRALS_TABLE_ID)
    table.update(record_id, data)


def delete_client_referral(record_id: str):
    """Delete a client referral record."""
    api = Api(AIRTABLE_API_KEY)
    table = api.table(AIRTABLE_BASE_ID, AIRTBALE_CLIENT_REFERRALS_TABLE_ID)
    table.delete(record_id)
