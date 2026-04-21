"""
Accountant Module

Comprehensive accounting operations including general accounting, financial statement preparation,
internal controls, credit and cash management, and tax compliance.
"""

from .teams.accountant_team import AccountantTeam as _accountant_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
accountant_team = TeamAdapter(_accountant_team_raw)

__all__ = ['accountant_team']
