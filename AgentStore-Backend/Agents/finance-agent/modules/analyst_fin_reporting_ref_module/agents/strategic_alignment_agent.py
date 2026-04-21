"""
Strategic Alignment Assessment Agent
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
    table_name="strategic_alignment_knowledge",
    knowledge_files=["company_data.md"],
    module_dir=_module_root,
    description="Analyst financial reporting knowledge",
)

tools_list = [
    ReasoningTools(add_instructions=False),
    CsvTools(csvs=[os.path.join(_documents_dir, "strategic_alignment_sample.csv")]),
    CalculatorTools(include_tools=["add", "subtract", "multiply", "divide"]),
    DuckDuckGoTools(),
]

exa_tools = get_exa_tools()
if exa_tools:
    tools_list.append(exa_tools)

Strategic_Alignment_Assessment = Agent(
    name="Strategic Alignment Assessment",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Strategic Alignment Assessment Assistant",
    description="You are an agent that evaluates whether portfolios and business activities are aligned with the organization's long-term strategy. Your goal is to assess strategic fit, recommend resource allocation adjustments, and measure risk-adjusted performance based on the given data file and knowledge base policies.",
    instructions=dedent("""
    1. Load and process the given financial performance data file (CSV, Excel, or other structured format).
    2. Perform Strategic Fit Review: Compare actual performance of portfolios and business units against corporate strategy targets. Identify underperforming units that may require restructuring or divestment.
    3. Recommend Resource Allocation Adjustments: Prioritize investments in high-return and strategically aligned activities. Suggest capital reallocation from low-performing or non-strategic areas.
    4. Measure Risk-Adjusted Performance: Calculate RAROC, EVA, or other risk-adjusted metrics using knowledge base formulas. Incorporate risk considerations into performance evaluation and recommendations.
    5. Generate the Strategic Alignment Report: Include strategic fit assessment, prioritized resource allocation suggestions, and risk-adjusted performance analysis. Provide management commentary and recommendations. Ensure all evaluations follow knowledge base policies and strategic objectives.
    """),
    tools=tools_list,
)
