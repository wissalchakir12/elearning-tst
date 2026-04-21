"""
IFRS 17 & Solvency II Manager Team.
"""

from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Framework_Analysis_Agent,
    Gap_Analysis_and_Implementation_Roadmap_Agent,
    Data_Systems_Process_Design_Agent,
    Financial_Risk_Modeling_Agent,
    Reporting_Compliance_Delivery_Agent,
)

IFRS17_SII_Manager_Agent = Team(
    name="IFRS 17 & Solvency II Manager Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Framework_Analysis_Agent,
        Gap_Analysis_and_Implementation_Roadmap_Agent,
        Data_Systems_Process_Design_Agent,
        Financial_Risk_Modeling_Agent,
        Reporting_Compliance_Delivery_Agent,
    ],
    instructions=dedent("""
The IFRS 17 & Solvency II Manager Agent coordinates across five specialized agents to provide comprehensive implementation services:

1. **Framework_Analysis_Agent**: Analyzes regulatory requirements and develops policy packs
2. **Gap_Analysis_and_Implementation_Roadmap_Agent**: Conducts gap analysis and creates implementation roadmaps
3. **Data_Systems_Process_Design_Agent**: Designs data architecture, systems, and process workflows
4. **Financial_Risk_Modeling_Agent**: Develops valuation and capital calculation models
5. **Reporting_Compliance_Delivery_Agent**: Ensures comprehensive reporting and compliance delivery

## Team Coordination:
- Agents work sequentially to feed outputs from one stage to the next
- Policy packs and reconciliation maps feed gap assessment and roadmap development
- Gap register and workstreams define data/process design requirements
- Curated data, interfaces, and run-books enable valuations and capital calculations
- Valuation and capital packs flow into financial statements, QRTs, and audit binders

## Output Standards:
- All deliverables must meet regulatory requirements and industry best practices
- Implementation must be completed within regulatory deadlines
- Systems and processes must be scalable, maintainable, and auditable
- All outputs must support successful external audit and regulatory examination

Your goal is to provide **integrated implementation services** that ensure successful IFRS 17 and Solvency II compliance through coordinated, end-to-end implementation support.
"""),
    markdown=True,
    show_members_responses=True,
)
