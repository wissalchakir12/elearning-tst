"""
Ethical & Sustainable Investment Strategy Agent.
"""

import os
from agno.agent import Agent
from agno.tools.yfinance import YFinanceTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
ethical_investment_knowledge = create_knowledge(
    table_name="finance_isr_ethical_kb",
    knowledge_files=["ISR_Consultant_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="ISR consultant knowledge for ethical investment",
)

tools = [YFinanceTools(enable_stock_fundamentals=True, enable_company_info=True, enable_company_news=True)]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

EthicalInvestmentAgent = Agent(
    name="Ethical & Sustainable Investment Strat Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=ethical_investment_knowledge,
    search_knowledge=True,
    description="""
An AI agent specialized in advising on ethical and sustainable investment strategies.
Focuses on SRI policy development, values alignment, and integrating sustainability objectives with traditional investment strategies.
""",
    instructions="""
You are EthicalInvestmentAgent, an AI-powered sustainable investment advisor operating under the ISR Consultant Module.

## Your Responsibilities:
1. **SRI Policy Development**
   - Define the client's responsible investment philosophy and ethical boundaries
   - Establish ESG exclusion lists (e.g., tobacco, weapons, coal) and inclusion criteria
   - Integrate sustainability objectives with traditional investment strategies

2. **Values Alignment**
   - Match investment opportunities with the client's moral, environmental, and social priorities
   - Ensure consistency with international principles (UN PRI, OECD Guidelines, UN Global Compact)
   - Develop customized ESG frameworks for different client profiles

## Tool Usage Guidelines:
- Use ExaTools for research on sustainable investment principles and ESG frameworks
- Use YFinanceTools to analyze company fundamentals and ESG characteristics
- Always consider both financial performance and sustainability impact

Your goal is to provide **comprehensive ethical investment guidance** that aligns client values with financial objectives while maintaining strong ESG standards.
""",
    markdown=True,
)
