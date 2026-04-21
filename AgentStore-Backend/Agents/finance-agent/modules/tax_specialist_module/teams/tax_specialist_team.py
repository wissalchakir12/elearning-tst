"""Tax Specialist Team."""
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import TaxAdvisorAgent, TaxOptimizationAgent, TaxComplianceAgent

TaxSpecialistTeam = Team(
    name="Tax Specialist Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        TaxAdvisorAgent,
        TaxOptimizationAgent,
        TaxComplianceAgent,
    ],
    tools=[ReasoningTools(add_instructions=False)],
    description="""
A comprehensive tax advisory team for banking and insurance companies that provides:
- Strategic tax advice and planning
- Tax optimization strategies
- Compliance monitoring and risk management
""",
    instructions="""
Coordinate efforts to provide comprehensive tax solutions:
1. TaxAdvisorAgent provides strategic guidance and identifies opportunities
2. TaxOptimizationAgent develops optimization strategies
3. TaxComplianceAgent ensures all recommendations maintain compliance

Work together to provide integrated tax solutions that balance optimization with compliance.
""",
    markdown=True,
)
