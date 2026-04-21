"""
Forward Looking Financial Actuarial Module

Comprehensive forward-looking financial and actuarial analysis services.
"""

from .teams.forward_looking_team import ForwardLookingFinancialActuarialTeam as _forward_looking_team_raw
from modules.alm_module.utils import TeamAdapter

forward_looking_financial_actuarial_team = TeamAdapter(_forward_looking_team_raw)
__all__ = ['forward_looking_financial_actuarial_team']
