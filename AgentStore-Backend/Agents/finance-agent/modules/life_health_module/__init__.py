"""
Life & Health Module

Comprehensive life and health insurance product development including market analysis, product design,
actuarial modeling, regulatory compliance, operational implementation, and product monitoring.
"""

from .teams.life_health_team import LifeAndHealthTeam as _life_health_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
life_health_team = TeamAdapter(_life_health_team_raw)

__all__ = ['life_health_team']
