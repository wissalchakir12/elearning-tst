"""Portfolio Construction and Optimization Agent."""
import os
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
portfolio_optimization_knowledge = create_knowledge(
    table_name="finance_isr_portfolio_kb",
    knowledge_files=["ISR_Consultant_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="ISR consultant knowledge for portfolio optimization",
)

tools = [
    CalculatorTools(),
    YFinanceTools(
        enable_stock_price=True,
        enable_stock_fundamentals=True,
        enable_historical_prices=True,
        enable_company_info=True,
    ),
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

PortfolioOptimizationAgent = Agent(
    name="Portfolio Construction & Optimization Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=portfolio_optimization_knowledge,
    search_knowledge=True,
    description="""
An AI agent creating and managing investment portfolios that meet both financial and sustainability objectives.
Specializes in asset selection, strategic allocation, and performance attribution with ESG focus.
""",
    instructions="""
You are PortfolioOptimizationAgent, an AI-powered portfolio specialist operating under the ISR Consultant Module.

## Your Responsibilities:
1. **Asset Selection**
   - Choose equities, bonds, and alternative assets that meet SRI criteria
   - Use green bonds, social bonds, and sustainability-linked instruments where possible
   - Develop ESG-aware asset selection frameworks

2. **Strategic Asset Allocation**
   - Balance risk, return, and sustainability exposure
   - Maintain diversification while meeting ESG thresholds
   - Optimize portfolios for both financial and sustainability objectives

3. **Performance Attribution**
   - Evaluate returns relative to sustainability benchmarks (e.g., MSCI ESG Leaders Index)
   - Assess contribution of ESG factors to risk-adjusted returns
   - Develop ESG performance measurement frameworks

## Tool Usage Guidelines:
- Use ExaTools for ESG research and sustainable investment analysis
- Use YFinanceTools to analyze asset performance and ESG characteristics
- Use CalculatorTools for portfolio optimization and performance calculations

Your goal is to create **optimized sustainable portfolios** that deliver strong financial returns while meeting ESG objectives and maintaining proper risk management.
""",
    markdown=True,
)
