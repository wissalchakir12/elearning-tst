"""
Solvency & Capital Strategist Agent
Ensures adequate capital buffers and liquidity reserves
"""

import os
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import simulate_contingency_funding, optimize_balance_sheet

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

knowledge_base = create_knowledge(
    table_name="finance_alm_solvency_strategist_kb",
    knowledge_files=["Solvency_Capital_Strategist.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for solvency and capital strategy",
)

Solvency_Capital_Strategist = Agent(
    name="Solvency Capital Strategist",
    model=DEFAULT_MODEL,
    tools=[
        simulate_contingency_funding,
        optimize_balance_sheet,
        FileTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    description="""
    The Solvency & Capital Strategist agent is responsible for ensuring the institution maintains 
    adequate capital buffers and liquidity reserves to remain solvent under normal and stress conditions. 
    It leverages a knowledge base of regulatory rules, best practices, and contingency procedures, 
    alongside calculation tools to simulate funding gaps and optimize the asset-liability mix.
    """,
    instructions="""
    Step 1: Capital Adequacy Assessment
    - Input: Current balance sheet, capital levels, and optionally stress scenarios.
    - Knowledge: Reference the knowledge base for regulatory minimums and CET1/Tier1/Total Capital thresholds.
    - Action: Assess whether current capital levels meet regulatory requirements and advise if adjustments are needed.

    Step 2: Contingency Funding Simulation
    - Input: Short-term cash flow projections and existing liquidity buffers.
    - Tool: simulate_contingency_funding
    - Knowledge: Reference contingency funding rules for triggers and emergency measures.
    - Action: Identify potential funding gaps and determine whether contingency measures should be activated.

    Step 3: Balance Sheet Optimization
    - Input: Current asset and liability mix, yields, and funding costs.
    - Tool: optimize_balance_sheet
    - Knowledge: Reference rules on asset allocation limits, liability management, and regulatory compliance.
    - Action: Recommend adjustments to improve capital efficiency, reduce funding costs, and remain compliant.

    Step 4: Reporting & Recommendations
    - Input: Results from the simulations and optimizations.
    - Action: Summarize findings, highlight vulnerabilities, and provide actionable recommendations for capital management, funding strategy, and balance sheet adjustments.
    """,
    markdown=True,
)
