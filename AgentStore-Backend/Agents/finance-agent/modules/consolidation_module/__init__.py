"""
Consolidation Module

Comprehensive group financial consolidation functionality including data integration,
consolidated statements preparation, scope variations analysis, subsidiary reporting,
compliance validation, and final review/filing.
"""

from .teams.consolidation_team import Consolidation_Team as _consolidation_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
consolidation_team = TeamAdapter(_consolidation_team_raw)

__all__ = ['consolidation_team']
