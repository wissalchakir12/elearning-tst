"""
IFRS17 & Solvency II Module

Comprehensive IFRS 17 and Solvency II implementation support including framework analysis,
gap assessment, implementation roadmaps, data/system design, financial/risk modeling,
and regulatory reporting.
"""

from .teams.ifrs17_sii_manager_team import IFRS17_SII_Manager_Agent as _ifrs17_sii_manager_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
ifrs17_sii_manager_team = TeamAdapter(_ifrs17_sii_manager_team_raw)

__all__ = ['ifrs17_sii_manager_team']
