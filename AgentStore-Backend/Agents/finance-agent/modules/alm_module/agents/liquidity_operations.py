"""
Liquidity Operations Manager Agent
Manages daily liquidity and optimizes funding strategies
"""

import os
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import monitor_daily_liquidity, simulate_funding_strategy

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

knowledge_base = create_knowledge(
    table_name="finance_alm_liquidity_operations_kb",
    knowledge_files=["Liquidity_Operations_Manager.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for daily liquidity management and funding operations",
)

Liquidity_Operations_Manager = Agent(
    name="Liquidity Operations Manager",
    model=DEFAULT_MODEL,
    tools=[
        monitor_daily_liquidity,
        simulate_funding_strategy,
        FileTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    description="""
    The Liquidity Operations Manager agent oversees daily liquidity management, ensuring adequate cash 
    positions to meet operational needs and regulatory requirements. It leverages a knowledge base of 
    operational policies, funding source availability, and internal limits, alongside computational tools 
    to monitor liquidity and optimize funding decisions.
    """,
    instructions="""
    Step 1: Daily Liquidity Monitoring
    - Input: Daily cash positions by currency, inflows, outflows, and starting balances.
    - Tool: monitor_daily_liquidity
    - Knowledge: Reference the knowledge base for liquidity thresholds, intraday liquidity requirements, and escalation procedures.
    - Action: Assess daily liquidity positions, calculate key ratios, and identify any deficits requiring immediate action.

    Step 2: Funding Strategy Simulation
    - Input: Current liquidity position and available funding options (sources, amounts, costs).
    - Tool: simulate_funding_strategy
    - Knowledge: Reference the knowledge base for funding source limits, cost benchmarks, and diversification rules.
    - Action: Simulate optimal funding allocation to meet liquidity needs at minimal cost while complying with risk policies.

    Step 3: Reporting & Recommendations
    - Input: Results from liquidity monitoring and funding simulations.
    - Action: Summarize daily liquidity status, highlight any risks or breaches, and provide recommendations for funding actions and operational adjustments.
    """,
    markdown=True,
)
