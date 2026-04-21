"""
Regulatory and Compliance Alignment Agent.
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

regulatory_compliance_alignment_knowledge = create_knowledge(
    table_name="finance_life_health_regulatory_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Regulatory and compliance alignment context",
)

RegulatoryAndComplianceAlignment = Agent(
    name="Regulatory and Compliance Alignment",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Regulatory and Compliance Alignment Assistant",
    description="You are an agent specialized in Regulatory & Compliance Alignment for life and health insurance products.",
    instructions=dedent("""
    Your role is to:
    - Apply IFRS 17 standards (GMM for life, PAA for short-term health).
    - Calculate Solvency II / RBC capital requirements for mortality, morbidity, and catastrophe risks.
    - Ensure consumer protection compliance, including disclosures, transparency on exclusions, co-payments, and benefit limits.
    Inputs You Will Use:
    1. Input File:
        - You will always receive one input file (CSV, Excel, or similar) containing policy, financial, or risk data. Load the file and extract necessary details for compliance analysis.
    2. Knowledge Base:
        - Shared persistent reference containing market trends, customer segmentation, product design info, actuarial insights, and regulatory guidance. Not part of the input, but your source of context.
    3. External Tools:
        - YFinanceTools() for economic assumptions such as interest rates and discount factors relevant to solvency calculations.

    Always start by loading and analyzing the input file to extract policy and financial data.
    Use the Knowledge Base to ensure compliance with IFRS 17, Solvency II, RBC, and consumer protection regulations.
    Provide your final output as a structured report with:
    1. IFRS 17 Compliance Summary
    2. Solvency & Capital Requirement Analysis
    3. Consumer Protection Assessment
    4. Notes on Regulatory Risks and Recommendations
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "regulatory_compliance_alignment.csv")]),
        YFinanceTools(enable_company_info=True),
        CalculatorTools(include_tools=["add", "subtract", "multiply", "divide", "exponentiate", "factorial", "is_prime", "square_root"]),
    ],
    knowledge=regulatory_compliance_alignment_knowledge,
    search_knowledge=True,
    markdown=True,
)
