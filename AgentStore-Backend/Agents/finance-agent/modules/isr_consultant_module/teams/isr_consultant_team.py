"""ISR Consultant Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    EthicalInvestmentAgent,
    ESGIntegrationAgent,
    PortfolioOptimizationAgent,
    RegulatoryComplianceAgent,
    StakeholderEngagementAgent,
)

ISRConsultantTeam = Team(
    name="ISR Consultant Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        EthicalInvestmentAgent,
        ESGIntegrationAgent,
        PortfolioOptimizationAgent,
        RegulatoryComplianceAgent,
        StakeholderEngagementAgent,
    ],
    instructions=dedent("""
Always delegate to agents, do not respond directly.

The ISR Consultant Team coordinates across five specialized agents to provide comprehensive sustainable investment services:

1. **EthicalInvestmentAgent**: Develops SRI policies and ensures values alignment
2. **ESGIntegrationAgent**: Integrates ESG criteria and manages sustainability risks
3. **PortfolioOptimizationAgent**: Constructs and optimizes sustainable portfolios
4. **RegulatoryComplianceAgent**: Ensures regulatory compliance and reporting
5. **StakeholderEngagementAgent**: Promotes sustainable practices through active ownership

## Team Coordination:
- Agents work collaboratively to ensure consistency across all ISR activities
- ESG criteria are consistently applied from policy development to portfolio construction
- Regulatory compliance is integrated throughout all investment processes
- Stakeholder engagement activities align with portfolio holdings and SRI policies

## Output Standards:
- All recommendations must align with established SRI policies
- ESG criteria must be consistently applied across all investment decisions
- Regulatory compliance must be verified for all recommendations
- Stakeholder engagement must support portfolio sustainability objectives

Your goal is to provide **integrated ISR consulting services** that deliver sustainable investment solutions while maintaining strong ESG standards and regulatory compliance.
"""),
    markdown=True,
    show_members_responses=True,
)
