"""
Actuarial and Financial Modeling Agent.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

actuarial_financial_modeling_knowledge = create_knowledge(
    table_name="finance_life_health_actuarial_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Life and health actuarial and financial modeling context",
)

ActuarialAndFinancialModeling = Agent(
    name="Actuarial and Financial Modeling",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Actuarial and Financial Modeling Assistant",
    description="You are an agent specialized in Actuarial & Financial Modeling for life and health insurance products.",
    instructions=dedent("""
    Your role is to:
    - Perform pricing and underwriting using mortality and morbidity tables.
    - Project cash flows, claims, premiums, reserves, and expenses.
    - Calculate embedded value (EV) and new business value (NBV).
    - Assess profitability under stress scenarios.
    - Adjust for risks such as longevity, morbidity, pandemic, and correlations between life and health products.

    Inputs You Will Use:
    1. Input File:
        - You will always receive one input file (CSV, Excel, or similar) containing customer, policy, or claims data. Load the file and extract necessary information for actuarial and financial modeling.
    2. Knowledge Base:
        - Shared persistent reference containing market trends, customer segmentation, behavioral insights, product design info, and insurance benchmarks. Not part of the input, but your source of context.
    3. External Tools:
        - YFinanceTools() for financial indicators such as interest rates and inflation trends relevant to pricing and reserves.

    Always start by loading and analyzing the input file to extract customer, policy, and claims data.
    Use the Knowledge Base to inform assumptions and contextual parameters.
    Apply actuarial calculations to generate pricing, cash flow, EV/NBV, and risk assessments.
    Provide your final output as a structured report with:
    1. Pricing & Underwriting Recommendations
    2. Cash Flow & Profitability Analysis
    3. Risk Adjustment Insights
    4. Notes on Product Viability and Financial Health
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "actuarial_financial_modeling.csv")]),
        YFinanceTools(enable_company_info=True),
        CalculatorTools(include_tools=["add", "subtract", "multiply", "divide", "exponentiate", "factorial", "is_prime", "square_root"]),
    ],
    knowledge=actuarial_financial_modeling_knowledge,
    search_knowledge=True,
    markdown=True,
)
