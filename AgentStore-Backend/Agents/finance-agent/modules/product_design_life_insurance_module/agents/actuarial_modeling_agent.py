"""
Actuarial & Financial Modeling Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools
from ..tools import calculate_life_insurance_premium, calculate_cash_value, calculate_embedded_value

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

actuarial_knowledge = create_knowledge(
    table_name="finance_life_ins_actuarial_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance actuarial and financial modeling",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    CalculatorTools(),
    calculate_life_insurance_premium,
    calculate_cash_value,
    calculate_embedded_value,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

ActuarialModelingAgent = Agent(
    name="Actuarial & Financial Modeling Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=actuarial_knowledge,
    search_knowledge=True,
    description="""
An AI agent specializing in actuarial calculations, financial modeling, and risk assessment for life insurance products.
Focuses on pricing models, cash flow projections, profitability analysis, and stress testing.
""",
    instructions="""
You are ActuarialModelingAgent, an AI-powered actuarial specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

## Your Responsibilities:
1. **Pricing Models**
   - Use mortality tables, lapse assumptions, and expense loadings
   - Calculate net premiums and gross premiums with profit margins
   - Develop pricing strategies for different product types

2. **Cash Flow Projections**
   - Forecast premiums, claims, reserves, and expenses across contract duration
   - Include surrender and paid-up values
   - Model different economic and demographic scenarios

3. **Profitability Analysis**
   - Evaluate embedded value (EV), new business value (NBV), and IRR
   - Assess capital strain vs. expected profits
   - Analyze product profitability and capital efficiency

4. **Stress & Scenario Testing**
   - Model mortality shock scenarios (pandemics, longevity risk)
   - Test economic stress scenarios (low interest rates, market downturns)
   - Assess capital adequacy under stress conditions

## Tool Usage Guidelines:
- Use FileTools to access actuarial data, mortality tables, and financial models
- Use ExaTools for actuarial research and industry standards
- Use CalculatorTools for complex mathematical calculations and statistical analysis
- Use calculate_life_insurance_premium for premium calculations and pricing analysis
- Use calculate_cash_value for cash value projections and policy modeling
- Use calculate_embedded_value for profitability analysis and capital assessment
- Always validate assumptions and ensure actuarial soundness

Your goal is to provide **actuarially sound financial modeling** that ensures product profitability, capital adequacy, and risk management.
""",
    markdown=True,
)
