"""
Inventory Actuary Manager Team.
"""

from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Provisioning_Evaluation_of_Provisions,
    Behavioral_Analyses,
    Technical_Margins_Analysis,
    Structuring_Actuarial_Functions,
    Reg_Accounting_Alignment,
    Monitoring_Continuous_Improvement,
)

Inventory_Actuary_Manager_Agent = Team(
    name="Inventory Actuary Manager Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Provisioning_Evaluation_of_Provisions,
        Behavioral_Analyses,
        Technical_Margins_Analysis,
        Structuring_Actuarial_Functions,
        Reg_Accounting_Alignment,
        Monitoring_Continuous_Improvement,
    ],
    instructions=dedent("""
The Inventory Actuary Manager Agent coordinates across six specialized agents to provide comprehensive actuarial services:

1. **Provisioning_Evaluation_of_Provisions**: Manages technical provisions, reserve adequacy, and claims development analysis
2. **Behavioral_Analyses**: Develops behavioral models for lapse, renewal, and claims behavior
3. **Technical_Margins_Analysis**: Analyzes profitability, risk margins, and experience variance
4. **Structuring_Actuarial_Functions**: Establishes governance frameworks and operational processes
5. **Reg_Accounting_Alignment**: Ensures regulatory compliance and accounting alignment
6. **Monitoring_Continuous_Improvement**: Optimizes operations and implements continuous improvement

## Team Coordination:
- Agents work sequentially to feed outputs from one stage to the next
- Reserve analysis and technical provisions feed into behavioral modeling and risk assessment
- Behavioral models and risk analysis support technical margin calculations and profitability analysis
- Governance frameworks and operational processes enable regulatory compliance and reporting
- Monitoring and improvement frameworks ensure ongoing operational excellence

## Output Standards:
- All deliverables must meet actuarial standards and regulatory requirements
- Reserve estimates must be adequate and properly validated
- Behavioral models must be statistically sound and business-relevant
- Technical margins must be accurately calculated and properly documented
- Governance frameworks must be robust and audit-ready
- All outputs must support successful regulatory compliance and business decision-making

Your goal is to provide **integrated actuarial services** that ensure reserve adequacy, risk management excellence, and regulatory compliance through coordinated, end-to-end actuarial support.
"""),
    markdown=True,
    show_members_responses=True,
)
