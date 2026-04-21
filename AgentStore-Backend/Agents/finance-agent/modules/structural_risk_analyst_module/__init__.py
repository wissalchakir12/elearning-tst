"""
Structural Risk Analyst Module

Comprehensive structural risk analysis and regulatory reporting functionality including
solvency, liquidity, interest rate risk, FX risk, and regulatory compliance monitoring.
"""

from .teams.structural_risk_analyst_team import StructuralRiskAnalystTeam as _structural_risk_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
structural_risk_analyst_team = TeamAdapter(_structural_risk_team_raw)

__all__ = ['structural_risk_analyst_team']
