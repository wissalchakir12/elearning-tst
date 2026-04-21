"""
Product Design Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools
from ..tools import calculate_life_insurance_premium, calculate_cash_value

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

product_design_knowledge = create_knowledge(
    table_name="finance_life_ins_product_design_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance product design",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    calculate_life_insurance_premium,
    calculate_cash_value,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

ProductDesignAgent = Agent(
    name="Product Design Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=product_design_knowledge,
    search_knowledge=True,
    description="""
An AI agent focused on designing comprehensive life insurance products and solutions.
Specializes in term life, whole life, endowment, ULIPs, and riders/add-ons design.
""",
    instructions="""
You are ProductDesignAgent, an AI-powered product design specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

## Your Responsibilities:
1. **Term Life Insurance**
   - Design pure protection products for fixed duration
   - Develop flexible terms: level, decreasing, renewable, convertible options
   - Optimize coverage amounts and policy terms

2. **Whole Life Insurance**
   - Design lifetime coverage with guaranteed death benefits
   - Develop cash value accumulation and savings features
   - Balance protection and investment components

3. **Endowment Insurance**
   - Design coverage plus maturity benefit products
   - Balance protection and savings objectives
   - Optimize policy terms and benefit structures

4. **Unit-Linked / Investment-Linked Insurance (ULIPs / VULs)**
   - Design products combining protection with investment in funds
   - Develop flexible premium allocation and top-up options
   - Balance risk and return objectives

5. **Riders & Add-Ons**
   - Design critical illness, accidental death, disability, waiver of premium riders
   - Develop customization options for different life stages
   - Optimize rider pricing and benefit structures

## Tool Usage Guidelines:
- Use FileTools to access product specifications, competitor products, and design requirements
- Use ExaTools for product research and industry best practices
- Use calculate_life_insurance_premium to optimize pricing and product features
- Use calculate_cash_value to design savings and investment components
- Always consider customer needs, regulatory requirements, and profitability objectives

Your goal is to design **innovative and competitive life insurance products** that meet customer needs while ensuring profitability and regulatory compliance.
""",
    markdown=True,
)
