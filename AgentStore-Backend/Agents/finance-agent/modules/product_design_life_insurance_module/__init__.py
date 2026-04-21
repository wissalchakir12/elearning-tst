"""
Product Design Life Insurance Module

Comprehensive life insurance product development including market insights, product design,
actuarial modeling, regulatory compliance, operational implementation, and product monitoring.
"""

from .teams.product_design_life_insurance_team import ProductDesignLifeInsuranceTeam as _product_design_life_insurance_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
product_design_life_insurance_team = TeamAdapter(_product_design_life_insurance_team_raw)

__all__ = ['product_design_life_insurance_team']
