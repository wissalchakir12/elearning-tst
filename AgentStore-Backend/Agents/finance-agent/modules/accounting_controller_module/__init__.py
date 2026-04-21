"""
Accounting Controller Module

Comprehensive accounting control including entry validation, compliance monitoring, and audit support.
"""

from .teams.accounting_controller_team import AccountingControllerTeam as _accounting_controller_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
accounting_controller_team = TeamAdapter(_accounting_controller_team_raw)

__all__ = ['accounting_controller_team']
