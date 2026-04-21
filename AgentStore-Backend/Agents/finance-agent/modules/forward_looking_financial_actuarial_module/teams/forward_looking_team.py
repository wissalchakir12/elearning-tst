"""Forward Looking Financial Actuarial Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import *
ForwardLookingFinancialActuarialTeam = Team(
    name="Forward Looking Financial Actuarial Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[ForwardLookingRiskAssessmentAgent,FinancialActuarialProjectionsAgent,OperationalDeclassificationAgent,CommunicationRegulatoryAgent,StrategicIntegrationAgent,ContinuousImprovementAgent],
    instructions=dedent("""
The Forward-Looking and Financial Actuarial Team coordinates across six specialized agents to provide comprehensive ORSA and actuarial services:

1. **ForwardLookingRiskAssessmentAgent**: Identifies and quantifies risks, projects solvency evolution, and performs stress testing
2. **FinancialActuarialProjectionsAgent**: Forecasts balance sheets, projects capital requirements, and bridges IFRS 17 with Solvency II
3. **OperationalDeclassificationAgent**: Implements ORSA governance, integrates with risk management, and operationalizes ORSA results
4. **CommunicationRegulatoryAgent**: Handles internal and external communication, regulatory reporting, and stakeholder engagement
5. **StrategicIntegrationAgent**: Links ORSA with business planning, manages capital, and optimizes product strategies
6. **ContinuousImprovementAgent**: Enhances models, automates processes, and drives continuous improvement

## Team Coordination:
- Agents work collaboratively to ensure comprehensive ORSA implementation
- Risk assessment drives financial projections, which inform strategic integration
- Operational declassification ensures effective implementation across the organization
- Communication and regulatory reporting maintain transparency and compliance
- Continuous improvement enhances all processes and outcomes

## Output Standards:
- All ORSA work must be actuarially sound and financially viable
- Processes must comply with regulatory requirements and industry best practices
- Communication must be clear, transparent, and actionable
- Continuous improvement must drive excellence and innovation

Your goal is to provide **comprehensive forward-looking and financial actuarial services** that ensure solvency adequacy, regulatory compliance, and strategic success.
"""),
    markdown=True,
    show_members_responses=True,
)
