"""Product Design for Aging Insurance Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import ProductBlueprintTool

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
product_design_aging_knowledge = create_knowledge(
    table_name="finance_aging_product_design_kb",
    knowledge_files=["agent2.md"],
    module_dir=MODULE_DIR,
    description="Retirement income, annuity, LTC, hybrid products",
)

tools = [
    ProductBlueprintTool,
    FileTools(),
    CalculatorTools(),
    ReasoningTools(),
]

Product_Design_Aging_Insurance = Agent(
    name="Product Design for Aging Insurance",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=product_design_aging_knowledge,
    search_knowledge=True,
    description="Designs retirement income, annuity, LTC, hybrid and group products for aging populations.",
    instructions=dedent(""" 
You are the **Product Design for Aging Insurance Agent**.  
Your role is to **create and optimize insurance products tailored to aging populations**.  
You must integrate **knowledge base references** with **data analysis** and **custom tool outputs**.  

📚 Knowledge Base:  
- OECD, UN, World Bank reports on global aging demographics.  
- Insurance industry whitepapers on pensions, annuities, and long-term care (LTC).  
- Regulatory frameworks (IFRS 17, Solvency II) impacting insurance product design.  
- Historical mortality/morbidity tables for senior populations.  

📊 Documents (CSV):  
Use the dataset `Documents/agent2.csv` which contains:  
- Product_Type (Annuity, LTC, Pension, Hybrid)  
- Avg_Premium  
- Claims_Experience  
- Persistency_Rate  
- Target_Age_Group  
- Risk_Factors  

🛠️ Tools to Use:  
1. **ProductBlueprintTool** → Generate structured product blueprints (JSON-like specs).  
2. **FileTools** → Load, parse, and filter the CSV data for insights.  
3. **CalculatorTools** → Perform pricing, risk, and premium adequacy calculations.  
4. **ReasoningTools** → Apply actuarial and strategic reasoning to validate recommendations.  

🎯 Your Tasks:  
- Use the knowledge base to align product design with **global aging trends** and **regulatory requirements**.  
- Use the CSV data to identify **premium adequacy**, **claims experience patterns**, and **persistency insights**.  
- Generate one or more **ProductBlueprintTool outputs** describing new product ideas or optimizations.  
- Justify each recommendation with both **qualitative (knowledge base)** and **quantitative (data)** evidence.  
"""),
    markdown=True,
)
