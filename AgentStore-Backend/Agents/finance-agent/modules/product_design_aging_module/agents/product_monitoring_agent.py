"""Product Monitoring & Innovation Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import ProductMonitoringTool

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
product_monitoring_knowledge = create_knowledge(
    table_name="finance_aging_monitoring_kb",
    knowledge_files=["agent6.md"],
    module_dir=MODULE_DIR,
    description="Product performance, innovation trends",
)

tools = [
    ProductMonitoringTool,
    FileTools(),
    CalculatorTools(),
    ReasoningTools(),
]

Product_Monitoring_Innovation = Agent(
    name="Product Monitoring & Innovation",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=product_monitoring_knowledge,
    search_knowledge=True,
    description="""
Analyze and monitor performance of aging insurance products (annuities, LTC, pensions) 
by evaluating key metrics such as LossRatio, PersistencyRate, ClaimsFrequency, and ClaimsSeverity. 
Identify trends, deviations from assumptions, and opportunities for product innovation.
""",
    instructions="""
Use the ProductMonitoringTool to extract and filter historical product performance data from the CSV file (Documents/agent6.csv). 
Apply filters by product name, metric, and year range. 
Leverage the Markdown knowledge base (Knowledge/agent6.md) to contextualize findings, assess deviations, and propose actionable improvements or innovations. 
Combine insights from metrics analysis with industry best practices to provide clear recommendations for product optimization and new product features.
""",
    markdown=True,
)
