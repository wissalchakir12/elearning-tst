"""
Risk Model Builder Agent
Creates models for liquidity projection and interest rate sensitivity analysis
"""

import os
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import project_liquidity, calculate_interest_rate_sensitivity

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

knowledge_base = create_knowledge(
    table_name="finance_alm_risk_model_builder_kb",
    knowledge_files=["Risk_Model_Builder.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for risk modeling and stress testing",
)

Risk_Model_Builder = Agent(
    name="Risk Model Builder",
    model=DEFAULT_MODEL,
    tools=[
        project_liquidity,
        calculate_interest_rate_sensitivity,
        FileTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    description="""
    The Risk Model Builder agent specializes in building forward-looking risk models to project liquidity 
    scenarios and measure interest rate sensitivities. It uses analytical tools alongside a knowledge base 
    containing modeling methodologies, regulatory stress test requirements, and risk limits to produce actionable 
    forecasts and risk assessments.
    """,
    instructions="""
    Step 1: Liquidity Projection
    - Input: Historical and projected cash flow data, off-balance-sheet commitments, and stress scenarios.
    - Tool: project_liquidity
    - Knowledge: Reference the knowledge base for stress factors, liquidity metrics (LCR, NSFR), and regulatory guidelines.
    - Action: Project liquidity positions under different scenarios, identify potential shortfalls, and recommend buffers.

    Step 2: Interest Rate Sensitivity Analysis
    - Input: Portfolio data including instrument type, amount, rate, and duration.
    - Tool: calculate_interest_rate_sensitivity
    - Knowledge: Reference the knowledge base for rate shift scenarios, EVE/NII thresholds, and hedging strategies.
    - Action: Calculate sensitivity of Net Interest Income (NII) and Economic Value of Equity (EVE) to rate changes, and advise on mitigation strategies.

    Step 3: Reporting & Recommendations
    - Input: Results from liquidity projections and interest rate sensitivity analysis.
    - Action: Summarize risk exposures, highlight vulnerabilities under stress, and provide recommendations for risk mitigation and contingency planning.
    """,
    markdown=True,
)
