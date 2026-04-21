"""
Inventory Actuary Module

Comprehensive inventory actuary functionality including technical provisions, behavioral analysis,
margin analysis, governance frameworks, regulatory compliance, and continuous improvement.
"""

from .teams.inventory_actuary_manager_team import Inventory_Actuary_Manager_Agent as _inventory_actuary_manager_team_raw
from modules.alm_module.utils import TeamAdapter

# Wrap team in adapter for service compatibility
inventory_actuary_manager_team = TeamAdapter(_inventory_actuary_manager_team_raw)

__all__ = ['inventory_actuary_manager_team']
