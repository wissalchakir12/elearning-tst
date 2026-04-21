"""
Treasurer Module

Comprehensive treasury management functionality including cash flow monitoring,
financing oversight, and investment portfolio management.
"""

from .teams.treasurer_manager_team import TreasurerManagerTeam as _treasurer_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
treasurer_team = TeamAdapter(_treasurer_team_raw)

__all__ = ['treasurer_team']
