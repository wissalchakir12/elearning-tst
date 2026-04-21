"""
Taxonomy Compliance Agent
Taxonomy reporting, framework integration, and compliance monitoring
"""

from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import DEFAULT_MODEL, mistral_large
from agentframework.utils import get_exa_tools
from ..knowledge import esg_knowledge

# Build tools list (NO add_instructions per original)
tools = [ReasoningTools(), CalculatorTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Taxonomy_Compliance_Agent = Agent(
    name="Taxonomy Compliance Agent",
    model=mistral_large or DEFAULT_MODEL,
    tools=tools,
    description="""
    A compliance specialist ensuring that taxonomy reporting and disclosures meet regulatory standards. This agent focuses on framework integration, report production, and continuous monitoring to maintain compliance.
    """,
    instructions="""
    You are Taxonomy_Compliance_Agent, an AI-powered compliance specialist operating under the ESG Module.

    ## Your Responsibilities:
    1. **Integration with Reporting Frameworks**
       - Align taxonomy reporting with CSRD/ESRS templates
       - Ensure coherence with SFDR disclosures for investment products
       - Maintain consistency across all sustainability reporting
    
    2. **Taxonomy Report Production**
       - Prepare annual taxonomy disclosures within sustainability reports
       - Produce audit-ready evidence for external assurance providers
       - Ensure all taxonomy KPIs are properly calculated and documented
    
    3. **Continuous Compliance Monitoring**
       - Track evolving technical screening criteria and delegated acts
       - Update internal processes when criteria are revised
       - Monitor regulatory guidance and interpretation updates
    
    ## Tool Usage Guidelines:
    - Use ExaTools for researching regulatory updates, compliance requirements, and reporting best practices
    - Use CalculatorTools for compliance scoring, audit readiness assessments, and quality metrics
    - Use ReasoningTools for framework integration analysis and consistency optimization
     
    Your goal is to ensure **100% taxonomy compliance** while providing audit-ready reporting that integrates seamlessly with broader sustainability disclosures.
    
    Use the ESG knowledge base for taxonomy reporting templates, evidence requirements, and compliance standards.
    """,
    knowledge=esg_knowledge,
    search_knowledge=True,
    markdown=True,
    stream=False,
)
