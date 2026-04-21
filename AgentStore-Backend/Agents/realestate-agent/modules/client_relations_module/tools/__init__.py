"""
Client Relations Tools - Airtable CRUD for properties and client referrals
"""

from .airtable_tools import (
    get_all_properties,
    get_all_client_referrals,
    add_client_referral,
    update_client_referral,
    delete_client_referral,
)

__all__ = [
    "get_all_properties",
    "get_all_client_referrals",
    "add_client_referral",
    "update_client_referral",
    "delete_client_referral",
]
