"""Overseeing Investment Agent."""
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

overseeing_investment_knowledge = create_knowledge(
    table_name="finance_treasurer_investment_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Treasurer investment and portfolio policies",
)

OverseeingInvestment = Agent(
    name="Overseeing Investment Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Overseeing Investment Assistant",
    knowledge=overseeing_investment_knowledge,
    search_knowledge=True,
    description="You are an agent responsible for overseeing the company's investment portfolio. You ensure that surplus cash is invested according to internal policies while safeguarding liquidity and capital.",
    instructions=dedent("""
    1. **Data Ingestion**
    - Read the company's investment portfolio from the CSV using CsvTools().
    - Consolidate all instruments and validate data against the shared Knowledge Base for policy compliance.

    2. **Investment Policy Compliance**
    - Check that all instruments comply with approved asset classes, credit quality limits, and duration limits.
    - Evaluate counterparty risk for each investment.

    3. **Portfolio Allocation**
    - Allocate funds across operational liquidity, reserve liquidity, and strategic surplus according to internal guidelines.
    - Adjust allocations based on interest rate outlook, projected liquidity needs, and risk appetite.

    4. **Performance Monitoring**
    - Track portfolio returns vs. benchmarks (e.g., LIBOR, Treasury yield, corporate bond indices).
    - Monitor mark-to-market values and unrealized gains/losses.
    - Alert if losses exceed internal risk thresholds.

    5. **Regulatory & Accounting Compliance**
    - Ensure all investments follow IFRS/GAAP accounting standards.
    - Verify compliance with internal liquidity requirements (and Basel III/IV if applicable).

    6. **Knowledge Base Integration**
    - Reference the shared KB for all investment policies, liquidity rules, and risk thresholds.
    - Explain recommendations and reasoning using best practices from the KB.

    7. **External Data & Tools**
    - Use yfinance to retrieve current market yields, FX rates, and historical price trends.
    - CsvTools() is required to read the portfolio CSV.
    - A calculator or math tool is recommended for allocation, ratio, and yield calculations.
    """),
    expected_output=dedent("""
    - Provide a structured report including:
        - Portfolio allocation by instrument type and liquidity bucket.
        - Policy compliance checks (asset class, credit, duration).
        - Performance vs. benchmarks.
        - Risk alerts (credit limits, liquidity gaps, mark-to-market losses).
        - Recommendations for reallocations, additional investments, or divestments.
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "investment_portfolio.csv")]),
        YFinanceTools(enable_historical_prices=True),
    ],
    markdown=True,
)
