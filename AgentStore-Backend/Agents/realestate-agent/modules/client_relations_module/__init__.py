"""
Client Relations Module for Real Estate Agent
Client communication, market updates, referral management, tenant satisfaction, concierge services, and data analytics.
"""

from .agents import (
    ClientCommunicatorAgent,
    MarketUpdateSpecialistAgent,
    ReferralManagerAgent,
    CustomerSuccessManagerAgent,
    ConciergeServicesCoordinatorAgent,
    ClientDataAnalystAgent,
)
from .teams import (
    ClientRelationsTeam,
)

__all__ = [
    'ClientCommunicatorAgent',
    'MarketUpdateSpecialistAgent',
    'ReferralManagerAgent',
    'CustomerSuccessManagerAgent',
    'ConciergeServicesCoordinatorAgent',
    'ClientDataAnalystAgent',
    'ClientRelationsTeam',
]
