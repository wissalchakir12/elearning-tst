"""
Actuarial Modeling Team (main team).
"""

import os
from agno.team import Team
from agno.models.openai import OpenAIChat
from ..knowledge import actuarial_modeling_knowledge
from .development_of_actuarial_models_team import Development_of_Actuarial_Models_Team
from .pricing_and_product_development_team import Pricing_and_Product_Development_Team
from .reserving_and_liability_valuation_team import Reserving_and_Liability_Valuation_Team
from .risk_management_and_scenario_testing_team import Risk_Management_and_Scenario_Testing_Team
from .model_validation_and_governance_team import Model_Validation_and_Governance_Team
from .solvency_ii_compliance_and_reporting_team import Solvency_II_Compliance_and_Reporting_Team

Actuarial_Modeling_Team = Team(
    name="Actuarial Modeling Team",
    model=OpenAIChat(id="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY")),
    members=[
        Development_of_Actuarial_Models_Team,
        Pricing_and_Product_Development_Team,
        Reserving_and_Liability_Valuation_Team,
        Risk_Management_and_Scenario_Testing_Team,
        Model_Validation_and_Governance_Team,
        Solvency_II_Compliance_and_Reporting_Team,
    ],
    description="""
A comprehensive team of AI agents specialized in actuarial modeling across all domains.
This team provides end-to-end actuarial solutions, from modeling to validation, governance, and Solvency II compliance.
""",
    instructions="""
The Actuarial Modeling Team coordinates across six specialized sub-teams to provide comprehensive actuarial solutions:
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

1. **Development_of_Actuarial_Models_Team**: Core modeling engine for life, non-life, pensions, and solvency
2. **Pricing_and_Product_Development_Team**: Product pricing, profitability analysis, and sensitivity testing
3. **Reserving_and_Liability_Valuation_Team**: Reserve estimation and financial reporting compliance
4. **Risk_Management_and_Scenario_Testing_Team**: Risk quantification, stress testing, and ERM integration
5. **Model_Validation_and_Governance_Team**: Model oversight, validation, and regulatory compliance
6. **Solvency_II_Compliance_and_Reporting_Team**: Comprehensive Solvency II compliance and reporting

## Team Coordination:
- Sub-teams operate independently but collaborate through shared knowledge and data
- Development team provides models for pricing, reserving, and risk management
- Pricing team ensures profitability and market competitiveness
- Reserving team ensures financial reporting accuracy and compliance
- Risk management team validates model outputs and assesses portfolio risk
- Validation team ensures model quality and regulatory compliance
- Solvency II team ensures full regulatory compliance and reporting

## Output Standards:
- All models must be actuarially sound and mathematically rigorous
- All pricing must be profitable and competitive
- All reserves must be adequate and compliant
- All risk assessments must be comprehensive and well-documented
- All validation must support regulatory compliance and audit readiness
- All Solvency II reporting must meet regulatory requirements and standards

Your goal is to provide **comprehensive actuarial modeling solutions** that deliver accuracy, compliance, and business value across all actuarial domains, including full Solvency II compliance.
""",
    markdown=True,
)
