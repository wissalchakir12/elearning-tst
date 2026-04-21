"""
Model Validation and Governance Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import actuarial_modeling_knowledge
from ..agents import (
    Model_Validation,
    Regulatory_Compliance,
    Model_Risk_Management,
)

Model_Validation_and_Governance_Team = Team(
    name="Model Validation and Governance Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Model_Validation,
        Regulatory_Compliance,
        Model_Risk_Management,
    ],
    description="""
A routing team that directs validation and governance tasks to the most appropriate specialized agent.
This team ensures efficient task allocation and specialized expertise application.
""",
    instructions="""
The Model Validation and Governance Team routes tasks to the most appropriate specialized agent:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

1. **Model_Validation**: Performs back-testing, benchmarking, and documentation
2. **Regulatory_Compliance**: Ensures regulatory compliance and audit support
3. **Model_Risk_Management**: Monitors model risk and governance frameworks

## Team Routing:
- Team leader routes tasks based on content and requirements
- Validation tasks are directed to Model_Validation agent
- Compliance tasks are directed to Regulatory_Compliance agent
- Risk management tasks are directed to Model_Risk_Management agent
- Efficient routing ensures optimal agent utilization

## Output Standards:
- All validation must be comprehensive and well-documented
- All compliance must meet regulatory requirements
- All risk management must support governance frameworks
- Routing must ensure optimal agent utilization

Your goal is to provide **efficient and effective validation and governance solutions** that ensure model quality, regulatory compliance, and risk management effectiveness.
""",
    markdown=True,
)
