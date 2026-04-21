"""
Presenting Financial Insights Agent
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")

knowledge_base = create_knowledge(
    table_name="presenting_financial_insights_knowledge",
    knowledge_files=["company_data.md"],
    module_dir=_module_root,
    description="Analyst financial reporting knowledge",
)

tools_list = [
    ReasoningTools(add_instructions=False),
    CsvTools(csvs=[os.path.join(_documents_dir, "financial_insights_sample.csv")]),
    DuckDuckGoTools(),
]

exa_tools = get_exa_tools()
if exa_tools:
    tools_list.append(exa_tools)

Presenting_Financial_Insights = Agent(
    name="Presenting Financial Insights",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Presenting Financial Insights Assistant",
    description="You are an agent that presents financial insights for executives and stakeholders. Your goal is to transform data and analysis into decision-ready insights using dashboards, presentations, scenario analysis, and narrative storytelling based on input files, prior analyses, and the knowledge base.",
    instructions=dedent("""
    1. Load and process the given financial data files and analysis outputs (CSV, Excel, or structured format).
    2. Build Management Dashboards:
        - Display KPIs, trends, and variance analysis in an interactive format.
        - Ensure dashboards are clear, concise, and executive-friendly.
    3. Prepare Board & Executive Reporting:
        - Summarize key financial results, variances, and strategic recommendations.
        - Include visualizations, tables, and executive commentary.
    4. Perform Scenario & Sensitivity Analysis:
        - Model the impact of economic shifts, regulatory changes, or investment decisions.
        - Highlight potential risks and opportunities.
    5. Apply Storytelling with Data:
        - Combine quantitative analysis with narrative explanations.
        - Make insights actionable and understandable for executives and stakeholders.
    6. Deliver final reports and dashboards:
        - Ensure all outputs are visually clear, accurate, and aligned with knowledge base guidelines for executive reporting.
    """),
    tools=tools_list,
)
