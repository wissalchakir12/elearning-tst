"""
Reporting Module

Comprehensive group reporting functionality including subsidiary assistance,
group instructions, compliance validation, data collection and consolidation,
control and validation, and closing process optimization.
"""

from .teams.reporting_team import ReportingTeam as _reporting_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
reporting_team = TeamAdapter(_reporting_team_raw)

__all__ = ['reporting_team']
