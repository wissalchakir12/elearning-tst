"""
Legal & Compliance Module for Real Estate Agent
Document compliance monitoring, Fair Housing review, contract analysis, and environmental compliance.
"""

from .agents import (
    LegalComplianceMonitorAgent,
    FairHousingSpecialistAgent,
    ContractSpecialistAgent,
    EnvironmentalComplianceManagerAgent,
)
from .teams import (
    LegalComplianceTeam,
)

__all__ = [
    'LegalComplianceMonitorAgent',
    'FairHousingSpecialistAgent',
    'ContractSpecialistAgent',
    'EnvironmentalComplianceManagerAgent',
    'LegalComplianceTeam',
]
