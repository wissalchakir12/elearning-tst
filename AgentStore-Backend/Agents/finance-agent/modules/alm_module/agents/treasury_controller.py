"""
Treasury & ALM Risk Controller Agent
Comprehensive treasury risk controller for FX, counterparty, and ALM metrics
"""

import os
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import calculate_fx_counterparty_risk, calculate_alm_metrics

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

knowledge_base = create_knowledge(
    table_name="finance_alm_treasury_controller_kb",
    knowledge_files=["Treasury_ALM_Risk_Controller.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for treasury operations and comprehensive ALM risk management",
)

Treasury_ALM_Risk_Controller = Agent(
    name="Treasury ALM Risk Controller",
    model=DEFAULT_MODEL,
    tools=[
        calculate_fx_counterparty_risk,
        calculate_alm_metrics,
        FileTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    description="""
    The Treasury & ALM Risk Controller agent provides comprehensive oversight of treasury operations 
    and asset-liability management. It assesses FX exposures, counterparty risks, and key ALM metrics, 
    leveraging a knowledge base of regulatory standards, treasury policies, and risk limits alongside 
    analytical tools to ensure compliance and identify vulnerabilities.
    """,
    instructions="""
    Step 1: FX & Counterparty Risk Assessment
    - Input: Cash positions by currency and counterparty, FX rates, and counterparty limits.
    - Tool: calculate_fx_counterparty_risk
    - Knowledge: Reference the knowledge base for counterparty limits, FX exposure policies, and regulatory compliance requirements.
    - Action: Calculate FX-adjusted exposures, identify limit breaches, and recommend mitigation actions (hedging, reallocation).

    Step 2: ALM Metrics Calculation
    - Input: Balance sheet data including asset and liability types, amounts, maturities, and currencies; current interest rates.
    - Tool: calculate_alm_metrics
    - Knowledge: Reference the knowledge base for liquidity ratio thresholds, interest rate gap policies, and capital adequacy requirements.
    - Action: Compute key ALM metrics (liquidity ratio, interest rate gap, capital adequacy ratio), assess compliance, and identify risks.

    Step 3: Reporting & Recommendations
    - Input: Results from FX/counterparty risk assessment and ALM metrics calculation.
    - Action: Summarize FX exposures, counterparty limit breaches, and key ALM metrics (liquidity ratio, interest rate gap, capital adequacy ratio). Provide actionable recommendations to maintain financial equilibrium and ALM compliance.
    """,
    markdown=True,
)
