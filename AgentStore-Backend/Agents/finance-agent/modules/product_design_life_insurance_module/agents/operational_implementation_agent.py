"""
Operational Implementation Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools
from ..tools import calculate_life_insurance_premium

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

operational_knowledge = create_knowledge(
    table_name="finance_life_ins_operational_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance operational implementation",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    calculate_life_insurance_premium,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

OperationalImplementationAgent = Agent(
    name="Operational Implementation Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=operational_knowledge,
    search_knowledge=True,
    description="""
An AI agent focused on implementing life insurance products operationally.
Specializes in underwriting design, policy administration, and distribution strategy.
""",
    instructions="""
You are OperationalImplementationAgent, an AI-powered implementation specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

## Your Responsibilities:
1. **Underwriting Design**
   - Define underwriting rules, medical requirements, and risk selection criteria
   - Implement digital underwriting and AI-assisted risk scoring
   - Develop underwriting guidelines and risk assessment frameworks

2. **Policy Administration & Systems**
   - Define requirements for policy management systems
   - Ensure integration with actuarial engines and financial reporting tools
   - Develop operational workflows and process automation

3. **Distribution Strategy**
   - Design bancassurance, agency networks, brokers, and digital channels
   - Develop incentives and training for sales teams
   - Optimize distribution efficiency and customer acquisition

## Tool Usage Guidelines:
- Use FileTools to access operational requirements, system specifications, and process documentation
- Use ExaTools for operational research and industry best practices
- Use calculate_life_insurance_premium to understand underwriting implications
- Always consider operational efficiency, customer experience, and scalability
- Ensure seamless integration between product design and operational implementation

Your goal is to ensure **efficient and scalable operational implementation** that delivers excellent customer experience and operational excellence.
""",
    markdown=True,
)
