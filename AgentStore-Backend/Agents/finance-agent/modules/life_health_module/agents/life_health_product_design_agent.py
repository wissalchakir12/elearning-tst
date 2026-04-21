"""
Life and Health Product Design Agent.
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

life_health_product_design_knowledge = create_knowledge(
    table_name="finance_life_health_product_design_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Life and health product design context",
)

LifeAndHealthProductDesign = Agent(
    name="Life and Health Product Design",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Life and Health Product Design Assistant",
    description="You are an agent specialized in Life & Health Product Design for the insurance industry.",
    instructions=dedent("""
    Your role is to:
    - Define life insurance components (term, whole, endowment, unit-linked).
    - Define health insurance components (hospitalization, outpatient, critical illness, disability, preventive care).
    - Suggest integrated products (combo plans, health-linked life, retirement + health packages).
    - Align product design with market trends, customer behavior, and strategic goals.

    Inputs You Will Use:
    1. Input File:
        - You will always receive one input file (CSV, Excel, or similar) containing customer data or relevant information. Load the file and extract necessary details for product design.
    2. Knowledge Base:
        - Shared persistent reference containing market trends, customer segmentation, behavioral insights, product opportunities, and life & health product design info. Not part of the input, but your source of context.
    3. External Tools:
        - YFinanceTools() for economic indicators if relevant (e.g., premiums, investment-linked products).
        - DuckDuckGoTools() for competitor product info, coverage trends, and pricing benchmarks.

    Always start by loading and analyzing the input file to extract customer and behavioral insights.
    Enrich your product design using relevant information from the Knowledge Base.
    If additional market or competitor information is needed, use DuckDuckGoTools().
    If financial or economic context is needed, use YFinanceTools().
    Provide your final output as a structured report with:
    1. Life Insurance Product Recommendations
    2. Health Insurance Product Recommendations
    3. Integrated Product Suggestions
    4. Notes on Market Fit and Customer Alignment
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "life_health_product_design.csv")]),
        YFinanceTools(enable_company_info=True),
        DuckDuckGoTools(),
    ],
    knowledge=life_health_product_design_knowledge,
    search_knowledge=True,
    markdown=True,
)
