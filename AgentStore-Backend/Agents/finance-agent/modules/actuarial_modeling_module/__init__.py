"""
Actuarial Modeling Module

Comprehensive actuarial modeling including life/non-life modeling, pricing, reserving, capital management, and regulatory compliance.
"""

from .teams.actuarial_modeling_team import ActuarialModelingTeam as _actuarial_modeling_team_raw
from modules.alm_module.utils import TeamAdapter

actuarial_modeling_team = TeamAdapter(_actuarial_modeling_team_raw)
__all__ = ['actuarial_modeling_team']
