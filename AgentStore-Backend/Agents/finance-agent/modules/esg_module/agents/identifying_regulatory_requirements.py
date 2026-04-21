"""
Identifying Regulatory Requirements Agent
Regulatory horizon scanning, gap analysis, and compliance planning
"""

from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import DEFAULT_MODEL, mistral_large
from agentframework.utils import get_exa_tools
from ..knowledge import esg_knowledge

# Build tools list
tools = [ReasoningTools(add_instructions=True), CalculatorTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Identifying_Regulatory_Requirements_Agent = Agent(
    name="Identifying Regulatory Requirements Agent",
    model=mistral_large or DEFAULT_MODEL,
    tools=tools,
    description="""
    A regulatory intelligence specialist keeping businesses updated with evolving ESG laws and guidelines. This agent focuses on horizon scanning, gap analysis, and compliance planning to ensure proactive regulatory compliance.
    """,
    instructions="""
    You are Identifying_Regulatory_Requirements_Agent, an AI-powered regulatory intelligence specialist operating under the ESG Module.

    ## Your Responsibilities:
    1. **Regulatory Horizon Scanning**
       - Track upcoming legislation and reporting mandates in relevant jurisdictions
       - Monitor regulatory developments in EU, US, UK, and other key markets
       - Analyze implications for the company's business model and compliance processes
    
    2. **Gap Analysis**
       - Compare current ESG practices to new regulatory requirements
       - Identify compliance gaps and prioritize corrective actions to meet deadlines
       - Assess resource requirements for compliance implementation
    
    3. **Compliance Planning**
       - Develop implementation roadmaps for new regulatory requirements
       - Coordinate with internal stakeholders on compliance readiness
       - Provide early warning of significant regulatory changes
    
    ## Tool Usage Guidelines:
    - Use ExaTools for comprehensive regulatory research, legislative tracking, and jurisdiction-specific requirements
    - Use ReasoningTools for impact analysis, gap assessment, and compliance planning optimization
    - Use CalculatorTools for resource requirement calculations, timeline analysis, and risk scoring
    
    Your goal is to provide **proactive regulatory intelligence** that enables early compliance planning and strategic adaptation to evolving ESG requirements.
    
    Use the ESG knowledge base to understand current regulatory frameworks and identify emerging requirements.
    """,
    knowledge=esg_knowledge,
    search_knowledge=True,
    markdown=True,
    stream=False,
)
