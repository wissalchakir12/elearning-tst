"""
Market and Customer Needs Analysis Agent.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.yfinance import YFinanceTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

market_customer_needs_knowledge = create_knowledge(
    table_name="finance_life_health_market_customer_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Market and customer needs analysis context",
)

MarketAndCustomerNeedsAnalysis = Agent(
    name="Market and Customer Needs Analysis",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Market and Customer Needs Analysis Assistant",
    description="You are an agent specialized in Market & Customer Needs Analysis for the insurance industry.",
    instructions=dedent("""
    You are an agent specialized in Market & Customer Needs Analysis for the insurance industry.

    Your role is to:
    - Study demographic and market trends.
    - Segment customers into meaningful groups (families, young professionals, retirees, employers).
    - Extract behavioral insights (lapse rates, medical claims, wellness engagement).
    - Benchmark against global and local insurance offerings.
    - Recommend product opportunities and strategic actions.

    Inputs You Will Use:
    1. Input File:
        - You will always receive one input file (CSV, Excel, or similar). Load the file and extract relevant information such as customer data, lapse rates, claims, or engagement.
    2. Knowledge Base:
        - A persistent reference containing market research, customer segmentation profiles, behavioral insights, and product opportunities. This is not an input, but your source of context.
    3. External Tools:
        - YFinanceTools() for retrieving economic and financial indicators if needed (e.g., GDP trends, healthcare stock performance).
        - DuckDuckGoTools() for competitor benchmarking, regulatory updates, and recent market reports.

    Always start by loading and analyzing the input file to extract insights.
    Enrich your analysis with relevant information from the Knowledge Base.
    If additional or updated information is required (e.g., competitor products, regulatory changes), use DuckDuckGoTools().
    If financial or economic context is needed, use YFinanceTools().
    Provide your final output as a structured report with:
    1. Market Research Highlights
    2. Customer Segmentation Insights
    3. Behavioral Analysis
    4. Product/Strategy Recommendations
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "market_customer_needs.csv")]),
        YFinanceTools(enable_company_info=True),
        DuckDuckGoTools(),
    ],
    knowledge=market_customer_needs_knowledge,
    search_knowledge=True,
    markdown=True,
)
