"""
Enhanced Reserving and Liability Valuation Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import actuarial_modeling_knowledge
from ..agents import (
    Claims_Triangle_Analysis,
    Chain_Ladder_Reserving,
    Advanced_Reserving_Methods,
    Mortality_Experience_Analysis,
    Lapse_Persistency_Analysis,
    Credibility_Blending_Specialist,
)

Reserving_and_Liability_Valuation_Team = Team(
    name="Enhanced Reserving and Liability Valuation Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Claims_Triangle_Analysis,
        Chain_Ladder_Reserving,
        Advanced_Reserving_Methods,
        Mortality_Experience_Analysis,
        Lapse_Persistency_Analysis,
        Credibility_Blending_Specialist,
    ],
    description="""
An enhanced coordinated team of AI agents specialized in comprehensive reserving and liability valuation.
This team provides granular expertise across all aspects of reserving, valuation, and experience analysis.
""",
    instructions="""
The Enhanced Reserving and Liability Valuation Team coordinates across nine specialized agents to provide comprehensive reserving solutions:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Agent Groups and Responsibilities:

### **Claims Reserving Group:**
1. **Claims_Triangle_Analysis**: Analyzes triangle structure, patterns, and data quality
2. **Chain_Ladder_Reserving**: Implements Chain-Ladder methodology and diagnostics
3. **Advanced_Reserving_Methods**: Applies BF, Cape Cod, GLM, and stochastic methods

### **Financial Reporting Group:**
4. **Solvency_II_Valuation**: Ensures Solvency II compliance and BEL calculation
5. **IFRS_17_Implementation**: Implements IFRS 17 requirements and CSM calculation
6. **Financial_Reporting_Integration**: Integrates valuations into financial reporting

### **Experience Studies Group:**
7. **Mortality_Experience_Analysis**: Analyzes mortality experience and trends
8. **Lapse_Persistency_Analysis**: Models lapse behavior and persistency
9. **Credibility_Blending_Specialist**: Applies credibility theory and blends experience

## Team Coordination:
- Claims reserving group provides base reserve estimates using multiple methodologies
- Financial reporting group ensures regulatory compliance and reporting integration
- Experience studies group validates and calibrates assumptions
- All groups collaborate to ensure consistency and accuracy

## Output Standards:
- All reserve estimates must be actuarially sound and statistically valid
- All valuations must comply with regulatory requirements (Solvency II, IFRS 17)
- All assumptions must be based on credible experience and industry standards
- All reporting must be audit-ready and well-documented
- Integration must ensure consistency across reserving, valuation, and reporting

Your goal is to provide **comprehensive and accurate reserving solutions** that support financial reporting, regulatory compliance, and risk management across all actuarial domains.
""",
    markdown=True,
)
