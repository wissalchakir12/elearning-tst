"""
CSRD Consultant Module

Comprehensive CSRD compliance and sustainability reporting services.
"""

from .teams.csrd_team import CSRDConsultantTeam as _csrd_team_raw
from modules.alm_module.utils import TeamAdapter

csrd_consultant_team = TeamAdapter(_csrd_team_raw)
__all__ = ['csrd_consultant_team']
