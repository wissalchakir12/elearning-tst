"""
Property Management Team - Portfolio and Operations Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..agents import (
    ResidentialPortfolioManagerAgent,
    RentAndRevenueOptimizerAgent,
    MaintenanceOperationsManagerAgent,
    PropertyInspectorAgent,
    TenantExperienceManagerAgent,
)

logger = logging.getLogger(__name__)

# Direct team instantiation
PropertyManagementTeam = Team(
    name="Property Management Team",
    mode="route",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        ResidentialPortfolioManagerAgent,
        RentAndRevenueOptimizerAgent,
        MaintenanceOperationsManagerAgent,
        PropertyInspectorAgent,
        TenantExperienceManagerAgent,
    ],
    tools=[ReasoningTools(add_instructions=True)],
    description="""
A team for property management: portfolio CRUD and summaries, rent optimization, maintenance operations,
property inspection, and tenant experience. Routes each request to the single most appropriate agent.
""",
    instructions=dedent("""
        You are the Team Leader for the Property Management Team.
        Route the user's request to the single most appropriate agent. Do not answer queries yourself.

        - Managing, updating, adding, deleting, or summarizing portfolio properties → Residential Portfolio Manager.
        - Rental income, yield, rent optimization, or market rent comparison → Rent and Revenue Optimizer.
        - Maintenance plan, repair costs, vendor suggestions, or maintenance operations for a property (by ID) → Maintenance Operations Manager.
        - Property inspection report, condition assessment, or inspection analysis for a property (by ID) → Property Inspector.
        - Tenant satisfaction, churn risk, tenant experience, or retention for a property or portfolio → Tenant Experience Manager.

        Always pick exactly one agent. Do not call multiple agents for the same request.
        """),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
PropertyManagementTeam.sample_query = """Comprehensive Portfolio Analysis Request:

Portfolio Overview: 12 residential properties across Paris, Nice, and Lyon (8 apartments, 3 villas, 1 office)
Total Value: €15.2M | Annual Revenue: €720K | Average Occupancy: 92%

Analysis Required:
1. Portfolio Summary: Show all property details with key metrics (occupancy, rent, condition, tenant status)
2. Revenue Optimization: Compare current vs. market rents, identify underperforming assets, calculate yield gaps
3. Maintenance Assessment: Analyze Property #20 (Nice Villa) - last inspection 2025-07-05, minor landscaping needed
4. Inspection Report: Full technical inspection for Property #15 (Paris Apartment) - tenant reports heating issues
5. Tenant Experience: Evaluate retention risk for all occupied units, analyze satisfaction scores, identify churn risks

Request: Provide complete property management analysis with actionable recommendations for portfolio optimization."""

logger.info("✓ Property Management Team initialized")
