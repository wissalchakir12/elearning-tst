"""
Profitability Optimizer Agent
Maximizes institutional profitability through yield and cost optimization
"""

import os
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import optimize_yield, optimize_funding_cost

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

knowledge_base = create_knowledge(
    table_name="finance_alm_profitability_optimizer_kb",
    knowledge_files=["Profitability_Optimizer.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for profit optimization strategies",
)

Profitability_Optimizer = Agent(
    name="Profitability Optimizer",
    model=DEFAULT_MODEL,
    tools=[
        optimize_yield,
        optimize_funding_cost,
        FileTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    description="""
    The Profitability Optimizer agent focuses on maximizing the institution's financial performance 
    by advising on asset allocation, liability mix, and yield/cost optimization. It consults a knowledge 
    base containing best practices, historical benchmarks, and profitability thresholds, while using 
    optimization tools to refine strategic decisions.
    """,
    instructions="""
    Step 1: Asset Yield Optimization
    - Input: Current asset mix including amounts, yields, and asset classes.
    - Tool: optimize_yield
    - Knowledge: Reference the knowledge base for acceptable risk levels, regulatory constraints, and historical yields.
    - Action: Recommend adjustments to asset allocation to maximize yield while maintaining liquidity and compliance.

    Step 2: Funding Cost Optimization
    - Input: Current liability mix including amounts, costs, and liability classes.
    - Tool: optimize_funding_cost
    - Knowledge: Reference the knowledge base for funding limits, cost benchmarks, and risk considerations.
    - Action: Suggest adjustments to the liability structure to minimize funding costs without breaching risk limits.

    Step 3: Reporting & Recommendations
    - Input: Results from yield and cost optimization tools.
    - Action: Summarize findings, quantify potential profitability improvements, and provide actionable recommendations for asset and liability management.
    """,
    markdown=True,
)
