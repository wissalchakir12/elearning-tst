"""
Risk Management and Scenario Testing Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import actuarial_modeling_knowledge
from ..agents import (
    Stress_Testing_Scenario_Analysis,
    Stochastic_Modeling,
    Enterprise_Risk_Management,
)

Risk_Management_and_Scenario_Testing_Team = Team(
    name="Risk Management and Scenario Testing Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Stress_Testing_Scenario_Analysis,
        Stochastic_Modeling,
        Enterprise_Risk_Management,
    ],
    description="""
A collaborative team of AI agents working together on comprehensive risk assessment tasks.
This team provides integrated risk management solutions and scenario analysis.
""",
    instructions="""
The Risk Management and Scenario Testing Team collaborates across three specialized agents to provide comprehensive risk assessment:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

1. **Stress_Testing_Scenario_Analysis**: Models extreme events and regulatory scenarios
2. **Stochastic_Modeling**: Runs Monte Carlo simulations and risk aggregation
3. **Enterprise_Risk_Management**: Integrates actuarial risks into ERM framework

## Team Collaboration:
- All agents work together on the same risk assessment task
- Team leader synthesizes outputs into comprehensive risk reports
- Integration ensures consistency across stress testing, stochastic modeling, and ERM
- Collaboration enhances risk assessment quality and comprehensiveness

## Output Standards:
- All risk assessments must be comprehensive and well-documented
- Stress testing must cover extreme but plausible scenarios
- Stochastic modeling must quantify uncertainty appropriately
- ERM integration must support strategic risk management

Your goal is to provide **comprehensive risk management solutions** that identify vulnerabilities, quantify uncertainty, and support strategic decision making.
""",
    markdown=True,
)
