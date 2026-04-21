"""Structural Risk Analyst Team."""
import os
from pathlib import Path
from agno.team import Team
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..knowledge import structural_risk_knowledge
from ..agents import (
    SolvencyReportingAgent,
    LiquidityRiskAgent,
    InterestRateRiskAgent,
    FXRiskAgent,
    RegulatoryCorrectionAgent,
)

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

StructuralRiskAnalystTeam = Team(
    name="Structural Risk Analyst Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        SolvencyReportingAgent,
        LiquidityRiskAgent,
        InterestRateRiskAgent,
        FXRiskAgent,
        RegulatoryCorrectionAgent,
    ],
    tools=[FileTools(base_dir=DOCUMENTS_DIR)],
    description="""
A comprehensive team of AI agents specialized in structural risk analysis and regulatory reporting for financial institutions.
This team ensures compliance with multiple regulatory regimes while providing deep insights into structural risks across solvency,
liquidity, interest rate, and foreign exchange exposures.
""",
    instructions="""
The Structural Risk Analyst Team coordinates across five specialized agents to provide comprehensive risk analysis and regulatory compliance:

1. **SolvencyReportingAgent**: Handles capital adequacy, RWA calculations, and solvency metrics
2. **LiquidityRiskAgent**: Manages liquidity ratios, stress testing, and funding stability analysis
3. **InterestRateRiskAgent**: Analyzes IRRBB, CSRBB, and interest rate sensitivity measures
4. **FXRiskAgent**: Monitors currency exposures and hedging effectiveness
5. **RegulatoryCorrectionAgent**: Ensures compliance across multiple regulatory regimes

## Team Coordination:
- Agents work collaboratively to ensure data consistency across all risk metrics
- Regulatory reporting follows a unified approach with shared data validation
- Stress testing scenarios are coordinated across all risk types
- Compliance monitoring is integrated across all regulatory requirements

## Output Standards:
- All reports must include regulatory compliance status
- Risk metrics must be validated against regulatory standards
- Audit trails must be maintained for all calculations and submissions
- Recommendations must be actionable and compliance-focused

## Tool Usage Guidelines:
- Use FileTools to read documents from the Documents folder (e.g. solvency_metrics_*.json, structural_risk_data.csv).

Your goal is to provide **integrated structural risk analysis** that ensures regulatory compliance while supporting strategic risk management decisions.
""",
    markdown=True,
)
