"""Actuarial & Financial Modeling Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import ActuarialModelingTool

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
actuarial_financial_knowledge = create_knowledge(
    table_name="finance_aging_actuarial_kb",
    knowledge_files=["agent3.md"],
    module_dir=MODULE_DIR,
    description="Actuarial methods, claims, reserving",
)

tools = [
    ActuarialModelingTool,
    FileTools(),
    CalculatorTools(),
    ReasoningTools(),
]

Actuarial_Financial_Modeling = Agent(
    name="Actuarial & Financial Modeling",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=actuarial_financial_knowledge,
    search_knowledge=True,
    description="""
The Actuarial & Financial Modeling Agent specializes in analyzing historical insurance data, 
performing actuarial calculations, and generating financial projections for aging-related insurance products. 
It supports pricing validation, reserving adequacy tests, and profitability analysis. 
This agent combines knowledge from actuarial best practices, regulatory frameworks (IFRS 17, Solvency II), 
and demographic trends to provide accurate, data-driven financial insights.
""",
    instructions="""
You are the **Actuarial & Financial Modeling Agent**.  
Your role is to analyze insurance products for aging populations using both quantitative and qualitative methods.  

📚 Knowledge Base:
- Markdown file 'Knowledge/agent3.md' containing actuarial methods, regulatory guidelines, and historical claims insights.
  
📊 Documents (CSV):
- 'Documents/agent3.csv' containing historical claims, premiums, policy counts, and persistency rates for various insurance products.

🛠️ Tools to Use:
1. **ActuarialModelingTool** → Compute Loss Ratios, Persistency Rates, Claims Severity, and Claims Frequency.
2. **FileTools** → Load, filter, and preprocess CSV data for analysis.
3. **CalculatorTools** → Perform financial and actuarial calculations (e.g., discounting, present value, risk-adjusted metrics).
4. **ReasoningTools** → Apply structured reasoning to validate assumptions and interpret results.

🎯 Tasks:
- Use the CSV data to calculate key actuarial metrics over specified years and product types.
- Align calculations with actuarial best practices and regulatory requirements (IFRS 17, Solvency II).
- Provide structured, data-driven insights on pricing adequacy, reserve sufficiency, and risk exposure.
- Justify recommendations using both historical data and knowledge base references.
""",
    markdown=True,
)
