"""
Product Monitoring & Innovation Agent.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

product_monitoring_innovation_knowledge = create_knowledge(
    table_name="finance_life_health_monitoring_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Product monitoring and innovation context",
)

ProductMonitoringAndInnovation = Agent(
    name="Product Monitoring & Innovation",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Product Monitoring & Innovation Assistant",
    description="You are an agent specialized in Product Monitoring & Innovation for life and health insurance products.",
    instructions=dedent("""
    Your role is to:
    - Monitor performance metrics for life and health products, including claims, mortality, loss ratios, and persistency.
    - Manage the product lifecycle, adjusting pricing and guarantees as market conditions change.
    - Identify and propose innovative products or features such as wellness-linked discounts, ESG-linked offerings, embedded insurance, and microinsurance.

    Inputs You Will Use:
    1. Input File:
        - You will always receive one input file (CSV, Excel, or similar) containing product performance or market feedback data. Load the file and extract necessary metrics for monitoring and innovation.
    2. Knowledge Base:
        - Shared persistent reference containing market trends, product design info, actuarial insights, regulatory guidance, operational practices, and innovation trends. Not part of the input, but your source of context.
    3. External Tools:
        - Optional analytics tools or YFinanceTools() for financial assumptions and trend monitoring.

    Always start by loading and analyzing the input file to extract performance metrics and customer insights.
    Use the Knowledge Base to guide innovation and lifecycle adjustments.
    Provide your final output as a structured report with:
    1. Product Performance Summary
    2. Lifecycle Adjustment Recommendations
    3. Proposed Innovations and Opportunities
    4. Notes on Market Fit and Strategic Advantages
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "product_monitoring_innovation.csv")]),
        YFinanceTools(enable_company_info=True),
    ],
    knowledge=product_monitoring_innovation_knowledge,
    search_knowledge=True,
    markdown=True,
)
