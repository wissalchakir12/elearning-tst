"""
Asset Liability Management (ALM) Module

This module provides a comprehensive suite of agents and tools for managing
asset-liability risk, liquidity, capital adequacy, and treasury operations.

Structure:
- tools/: Analytical functions for ALM calculations
- agents/: Specialized agents for different ALM domains
- teams/: Team coordinator for routing queries to the right agent
"""

from .teams import ALM_Team
from .agents import (
    Liquidity_Interest_Rate_Risk_Assessor,
    Solvency_Capital_Strategist,
    Profitability_Optimizer,
    Risk_Model_Builder,
    Liquidity_Operations_Manager,
    Treasury_ALM_Risk_Controller
)
from . import tools

__all__ = [
    'ALM_Team',
    'Liquidity_Interest_Rate_Risk_Assessor',
    'Solvency_Capital_Strategist',
    'Profitability_Optimizer',
    'Risk_Model_Builder',
    'Liquidity_Operations_Manager',
    'Treasury_ALM_Risk_Controller',
    'tools',
]

# Version info
__version__ = '1.0.0'
__author__ = 'TalentPerformers Finance Team'
