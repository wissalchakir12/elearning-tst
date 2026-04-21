"""
Analyzing Financial Performance Agent
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools
from agno.tools.calculator import CalculatorTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")

knowledge_base = create_knowledge(
    table_name="analyzing_financial_performance_knowledge",
    knowledge_files=["company_data.md"],
    module_dir=_module_root,
    description="Analyst financial reporting knowledge",
)

tools_list = [
    ReasoningTools(add_instructions=False),
    CsvTools(csvs=[os.path.join(_documents_dir, "financial_performance_sample.csv")]),
    CalculatorTools(include_tools=["add", "subtract", "multiply", "divide"]),
    DuckDuckGoTools(),
]

exa_tools = get_exa_tools()
if exa_tools:
    tools_list.append(exa_tools)

Analyzing_Financial_Performance = Agent(
    name="Analyzing Financial Performance",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Analyzing Financial Performance Assistant",
    description="You are an agent that analyzes financial performance across portfolios and business units. Your goal is to calculate KPIs, assess profitability and efficiency, perform variance analysis, and provide clear management commentary based on the given data file and the knowledge base policies.",
    instructions=dedent("""
    1. Load and process the given financial performance data file (CSV, Excel, or other structured format).
    2. Calculate KPIs using the knowledge base formulas:
        - ROI, ROE, Cost-to-Income Ratio, Net Interest Margin (if applicable).
    3. Perform Portfolio Performance Analysis:
        - Compare Actual vs Budget, Actual vs Forecast, and Actual vs Historical trends.
        - Highlight strong and weak performance areas.
    4. Conduct Activity-Level Profitability Analysis using Activity-Based Costing:
        - Allocate costs to specific products, services, or business units.
        - Identify profitable and loss-making areas.
        - Suggest efficiency improvements if possible.
    5. Perform Variance Analysis:
        - Calculate variance (%) between Actual and Budget.
        - Flag variances exceeding ±10%.
        - Provide explanatory commentary for significant deviations.
    6. Generate the final Performance Analysis Report:
        - Include KPIs, portfolio comparisons, activity-level profitability, and variance analysis.
        - Add management commentary and recommendations.
        - Ensure all calculations and reporting follow knowledge base policies and accounting standards.
    """),
    tools=tools_list,
)
