"""
Environmental, Social & Governance (ESG) Module

Comprehensive ESG management functionality including strategy development,
regulatory compliance, taxonomy implementation, and sustainability reporting.
"""

from .teams.esg_team import esg_team as _esg_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
esg_team = TeamAdapter(_esg_team_raw)

__all__ = ['esg_team']
