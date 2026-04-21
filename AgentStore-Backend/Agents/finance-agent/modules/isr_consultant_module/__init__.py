"""
ISR Consultant Module

Comprehensive socially responsible investment consulting including ethical investment strategies,
ESG integration, portfolio optimization, regulatory compliance, and stakeholder engagement.
"""

from .teams.isr_consultant_team import ISRConsultantTeam as _isr_consultant_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
isr_consultant_team = TeamAdapter(_isr_consultant_team_raw)

__all__ = ['isr_consultant_team']
