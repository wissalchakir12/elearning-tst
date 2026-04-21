"""
Product Design Aging Module

Comprehensive aging insurance product development including demographic analysis, product design,
actuarial modeling, regulatory compliance, operational implementation, and product monitoring.
"""

from .teams.product_design_aging_team import Product_Design_Aging_Team as _product_design_aging_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
product_design_aging_team = TeamAdapter(_product_design_aging_team_raw)

__all__ = ['product_design_aging_team']
