"""
Tax Specialist Module

Comprehensive tax management functionality including advisory, optimization,
and compliance for banking and insurance companies.
"""

from .teams.tax_specialist_team import TaxSpecialistTeam as _tax_specialist_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
tax_specialist_team = TeamAdapter(_tax_specialist_team_raw)

__all__ = ['tax_specialist_team']
