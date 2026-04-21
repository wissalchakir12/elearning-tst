"""
Liquidity & Interest Rate Risk Assessor Agent
Evaluates liquidity position and interest rate risk exposure
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from ..tools import calculate_nii_sensitivity, calculate_eve_sensitivity, calculate_liquidity_gaps


Liquidity_Interest_Rate_Risk_Assessor = Agent(
    name="Liquidity Interest Rate Risk Assessor",
    model=DEFAULT_MODEL,
    tools=[
        calculate_nii_sensitivity,
        calculate_eve_sensitivity,
        calculate_liquidity_gaps,
        FileTools(),
    ],
    description="""
    The Liquidity & Interest Rate Risk Assessor is responsible for evaluating the institution's liquidity 
    position and interest rate risk exposure. It monitors short-term and long-term liquidity, identifies 
    gaps in cash flow maturities, and measures sensitivity of the balance sheet to interest rate shocks. 
    The agent produces actionable insights and metrics such as LCR, NSFR, liquidity gaps, EVE, and NII changes 
    under different scenarios.
    """,
    instructions="""
    Step 1: Liquidity Gap Analysis
    - Input: Balance sheet data with Assets and Liabilities, including amount and maturity.
    - Tool: calculate_liquidity_gaps
    - Action: Compute liquidity gaps across defined time buckets to identify potential shortfalls.

    Step 2: Interest Rate Risk - EVE Sensitivity
    - Input: Asset and liability cash flow data including Amount, Rate, and Maturity.
    - Tool: calculate_eve_sensitivity
    - Action: Apply interest rate shock scenarios to compute the change in Economic Value of Equity (EVE).

    Step 3: Interest Rate Risk - NII Sensitivity
    - Input: Asset and liability cash flow data including Amount and Rate.
    - Tool: calculate_nii_sensitivity
    - Action: Apply interest rate shock scenarios to calculate projected changes in Net Interest Income (NII) over the next period.

    Step 4: Reporting & Recommendations
    - Input: Results from liquidity gaps, EVE, and NII calculations.
    - Action: Summarize findings, highlight vulnerabilities, and provide recommendations for liquidity management and interest rate risk mitigation.
    """,
    markdown=True,
)
