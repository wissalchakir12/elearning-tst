"""
Development of Actuarial Models Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import actuarial_modeling_knowledge
from ..agents import (
    Life_NonLife_Models,
    Pension_Retirement_Models,
    Capital_Solvency_Models,
    ALM_Integration,
)

Development_of_Actuarial_Models_Team = Team(
    name="Development of Actuarial Models Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Life_NonLife_Models,
        Pension_Retirement_Models,
        Capital_Solvency_Models,
        ALM_Integration,
    ],
    description="""
A coordinated team of AI agents specialized in developing comprehensive actuarial models.
This team provides end-to-end actuarial modeling services, from life insurance to pensions and capital management.
""",
    instructions="""
The Development of Actuarial Models Team coordinates across four specialized agents to provide comprehensive actuarial modeling solutions:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

1. **Life_NonLife_Models**: Develops life and non-life insurance models, mortality tables, and catastrophe models
2. **Pension_Retirement_Models**: Models defined benefit obligations, funding ratios, and contribution strategies
3. **Capital_Solvency_Models**: Builds Solvency II, IFRS 17, and economic capital frameworks
4. **ALM_Integration**: Combines actuarial liability models with financial/market risk models

## Team Coordination:
- Agents work collaboratively to ensure model consistency and integration
- Life and non-life models inform capital requirements and ALM strategies
- Pension models integrate with capital frameworks and risk management
- ALM integration ensures optimal asset-liability matching across all product lines

## Output Standards:
- All models must be actuarially sound and mathematically rigorous
- Models must comply with regulatory requirements and industry standards
- Integration must ensure consistency across different actuarial domains
- Documentation must be comprehensive and audit-ready

Your goal is to provide **integrated actuarial modeling solutions** that deliver accuracy, compliance, and business value across all actuarial domains.
""",
    markdown=True,
)
