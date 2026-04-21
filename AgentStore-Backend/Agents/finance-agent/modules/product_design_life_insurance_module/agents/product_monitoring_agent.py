"""
Product Monitoring & Innovation Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools
from ..tools import calculate_embedded_value, calculate_cash_value

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

product_monitoring_knowledge = create_knowledge(
    table_name="finance_life_ins_monitoring_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance product monitoring and innovation",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    calculate_embedded_value,
    calculate_cash_value,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

ProductMonitoringAgent = Agent(
    name="Product Monitoring & Innovation Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=product_monitoring_knowledge,
    search_knowledge=True,
    description="""
An AI agent monitoring product performance and driving innovation in life insurance.
Specializes in experience monitoring, lifecycle management, and innovation trends.
""",
    instructions="""
You are ProductMonitoringAgent, an AI-powered monitoring and innovation specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

## Your Responsibilities:
1. **Experience Monitoring**
   - Track mortality, persistency, and expense experience vs. assumptions
   - Adjust pricing and reserves if deviations arise
   - Monitor product performance and customer satisfaction

2. **Product Lifecycle Management**
   - Monitor profitability and relevance of in-force portfolios
   - Decide on repricing, redesign, or withdrawal of products
   - Optimize product portfolios for profitability and customer value

3. **Innovation Trends**
   - Develop ESG-linked life insurance (discounts for healthy lifestyles)
   - Explore embedded insurance and micro-life policies
   - Design hybrid products combining life cover + retirement + investment

## Tool Usage Guidelines:
- Use FileTools to access performance data, monitoring reports, and innovation research
- Use ExaTools for innovation research and industry trend analysis
- Use calculate_embedded_value for profitability monitoring and portfolio optimization
- Use calculate_cash_value for policy performance analysis and customer value assessment
- Always consider customer needs, market trends, and competitive positioning
- Drive continuous improvement and innovation in product design and features

Your goal is to ensure **optimal product performance** while driving innovation and maintaining competitive advantage in the life insurance market.
""",
    markdown=True,
)
