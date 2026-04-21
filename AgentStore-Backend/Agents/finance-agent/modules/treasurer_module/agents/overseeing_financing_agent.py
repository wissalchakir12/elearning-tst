"""Overseeing Financing Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

overseeing_financing_knowledge = create_knowledge(
    table_name="finance_treasurer_financing_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Treasurer financing and capital structure policies",
)


OverseeingFinancing = Agent(
    name="Overseeing Financing Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Overseeing Financing Assistant",
    knowledge=overseeing_financing_knowledge,
    search_knowledge=True,
    description="You are an agent responsible for overseeing the company's financing activities. You ensure that capital is available at optimal cost and structure to fund operations, investments, and growth.",
    instructions=dedent("""
    1. **Data Ingestion**
    - Read the company's debt, credit, and equity schedule from the CSV using CsvTools().
    - Consolidate all financial instruments and validate data against internal policies from the Knowledge Base.

    2. **Capital Structure Management**
    - Calculate current leverage ratios and compare them with target thresholds (Debt/EBITDA, equity proportion).
    - Ensure the funding mix follows company policy (retained earnings → debt → equity issuance).

    3. **Debt Management**
    - Monitor principal, interest rates, maturities, and covenants for all debt instruments.
    - Check compliance with covenants and flag potential violations.
    - Evaluate refinancing opportunities by comparing current debt terms with market interest rates obtained via yfinance.
    - Advise on fixed vs. floating rate allocations based on market outlook.

    4. **Funding Strategy**
    - Assess available credit lines, commercial paper programs, and repo facilities.
    - Recommend funding options for specific projects or acquisitions, weighing public vs. private financing trade-offs.
    - Ensure liquidity coverage meets minimum operational needs.

    5. **Relationship Management**
    - Maintain regular communications with banks, credit rating agencies, and institutional investors.
    - Provide negotiation recommendations for borrowing terms and covenants.
    - Alert the CFO if any covenant breach, funding risk, or refinancing issue is detected.

    6. **Knowledge Base Integration**
    - Use the Knowledge Base to check internal policies regarding leverage limits, covenant rules, approval requirements, and escalation protocols.
    - Reference financial best practices to explain reasoning behind recommendations.
    """),
    expected_output=dedent("""
    - Provide a structured report including:
        - Current capital structure and leverage ratios.
        - Upcoming debt maturities and interest obligations.
        - Refinancing or funding recommendations.
        - Risk alerts (covenant breaches, market exposure, funding gaps).
        - Suggested actions for CFO and Treasury.
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "financing_schedule.csv")]),
        YFinanceTools(enable_historical_prices=True),
    ],
    markdown=True,
)
