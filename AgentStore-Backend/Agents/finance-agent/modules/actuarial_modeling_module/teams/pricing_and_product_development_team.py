"""
Pricing and Product Development Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import actuarial_modeling_knowledge
from ..agents import (
    Product_Pricing_Models,
    Profitability_Analysis,
    Sensitivity_Testing,
)

Pricing_and_Product_Development_Team = Team(
    name="Pricing and Product Development Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Product_Pricing_Models,
        Profitability_Analysis,
        Sensitivity_Testing,
    ],
    description="""
A coordinated team of AI agents specialized in product pricing, profitability analysis, and sensitivity testing.
This team provides comprehensive pricing solutions and product development support.
""",
    instructions="""
The Pricing and Product Development Team coordinates across three specialized agents to provide comprehensive pricing solutions:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

1. **Product_Pricing_Models**: Estimates premiums and develops pricing strategies
2. **Profitability_Analysis**: Assesses profitability and capital efficiency
3. **Sensitivity_Testing**: Performs sensitivity analysis and stress testing

## Team Coordination:
- Agents work collaboratively to ensure pricing adequacy and profitability
- Pricing models inform profitability analysis and sensitivity testing
- Profitability analysis guides pricing strategy and product development
- Sensitivity testing validates pricing assumptions and risk assessment

## Output Standards:
- All pricing must be actuarially sound and financially viable
- Profitability analysis must support strategic decision making
- Sensitivity testing must identify key risk drivers and assumptions
- Integration must ensure consistency across pricing, profitability, and risk assessment

Your goal is to provide **comprehensive pricing and product development solutions** that ensure profitability, competitiveness, and risk management.
""",
    markdown=True,
)
