"""
Analyst Fin Reporting Ref Module

Comprehensive financial analysis and reporting for strategic decision-making.
"""

from .teams.analyst_team import AnalystFinReportingRefTeam as _analyst_team_raw
from modules.alm_module.utils import TeamAdapter

analyst_fin_reporting_ref_team = TeamAdapter(_analyst_team_raw)
__all__ = ['analyst_fin_reporting_ref_team']
