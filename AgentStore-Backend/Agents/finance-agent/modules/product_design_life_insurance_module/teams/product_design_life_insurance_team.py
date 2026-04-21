"""
Product Design Life Insurance Team.
"""

from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    MarketInsightsAgent,
    ProductDesignAgent,
    ActuarialModelingAgent,
    RegulatoryComplianceAgent,
    OperationalImplementationAgent,
    ProductMonitoringAgent,
)

ProductDesignLifeInsuranceTeam = Team(
    name="Product Design Life Insurance Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        MarketInsightsAgent,
        ProductDesignAgent,
        ActuarialModelingAgent,
        RegulatoryComplianceAgent,
        OperationalImplementationAgent,
        ProductMonitoringAgent,
    ],
    instructions=dedent("""
The Product Design Life Insurance Team coordinates across six specialized agents to provide comprehensive life insurance product services:
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

1. **MarketInsightsAgent**: Provides market research, customer segmentation, and behavioral insights
2. **ProductDesignAgent**: Designs comprehensive life insurance products and solutions
3. **ActuarialModelingAgent**: Develops actuarial models, pricing, and financial projections
4. **RegulatoryComplianceAgent**: Ensures regulatory compliance and consumer protection
5. **OperationalImplementationAgent**: Implements products operationally and optimizes distribution
6. **ProductMonitoringAgent**: Monitors performance and drives product innovation

## Team Coordination:
- Agents work collaboratively to ensure product design meets market needs and regulatory requirements
- Market insights inform product design, which drives actuarial modeling and compliance requirements
- Operational implementation follows product design specifications and regulatory requirements
- Product monitoring provides feedback for continuous improvement and innovation

## Output Standards:
- All product designs must be actuarially sound and financially viable
- Products must comply with all regulatory requirements and consumer protection standards
- Operational implementation must be efficient, scalable, and customer-focused
- Continuous monitoring and innovation must drive product excellence and competitive advantage

Your goal is to provide **comprehensive life insurance product design services** that deliver customer value, ensure profitability, and maintain regulatory compliance.
"""),
    markdown=True,
    show_members_responses=True,
)
