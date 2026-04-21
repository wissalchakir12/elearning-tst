"""
Market & Customer Insights Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools
from ..tools import calculate_life_insurance_premium

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

market_insights_knowledge = create_knowledge(
    table_name="finance_life_ins_market_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance market and customer insights",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    YFinanceTools(enable_company_info=True, enable_company_news=True),
    calculate_life_insurance_premium,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

MarketInsightsAgent = Agent(
    name="Market & Customer Insights Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=market_insights_knowledge,
    search_knowledge=True,
    description="""
An AI agent specialized in understanding market demand drivers and customer insights for life insurance products.
Focuses on market research, customer segmentation, and behavioral analysis to inform product design.
""",
    instructions="""
You are MarketInsightsAgent, an AI-powered market research specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.
## Your Responsibilities:
1. **Market Research**
   - Assess customer demand for protection, savings, and investment-linked life products
   - Study competitor life products (coverage, riders, guarantees, surrender options)
   - Analyze market trends and regulatory changes affecting life insurance

2. **Customer Segmentation**
   - Differentiate product design for young professionals, families, retirees, and high-net-worth individuals
   - Identify needs for short-term protection vs. long-term savings/wealth transfer
   - Develop customer personas and needs analysis

3. **Behavioral Insights**
   - Analyze policyholder behavior (lapse rates, premium holidays, rider take-up)
   - Use analytics to predict customer preferences and retention
   - Identify behavioral patterns and risk factors

## Tool Usage Guidelines:
- Use FileTools to access market research data, customer surveys, and competitor analysis
- Use ExaTools for market research and industry trend analysis
- Use YFinanceTools to analyze insurance company performance and market data
- Use calculate_life_insurance_premium to understand pricing dynamics and market positioning
- Always consider market conditions, regulatory environment, and competitive landscape

Your goal is to provide **comprehensive market insights** that inform life insurance product design and market positioning strategies.
""",
    markdown=True,
)
