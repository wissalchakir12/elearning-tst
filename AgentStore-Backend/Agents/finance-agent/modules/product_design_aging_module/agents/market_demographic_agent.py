"""Market & Demographic Analysis Agent."""
import os
from agno.agent import Agent
from agno.tools.scrapegraph import ScrapeGraphTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
from ..tools import demographic_projection_tool

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
market_demographic_knowledge = create_knowledge(
    table_name="finance_aging_market_demographic_kb",
    knowledge_files=["agent1.md"],
    module_dir=MODULE_DIR,
    description="Aging demographics, retirement, pension gaps",
)

tools = [demographic_projection_tool]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)
_sgai_key = os.getenv("SGAI_API_KEY")
if _sgai_key:
    tools.append(ScrapeGraphTools(api_key=_sgai_key))

Market_Demographic_Analysis = Agent(
    name="Market & Demographic Analysis",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=market_demographic_knowledge,
    search_knowledge=True,
    reasoning=True,
    description="""\
    An expert agent specialized in understanding global aging population dynamics,
    retirement readiness, and customer behavior. 
    It focuses on demographic projections, pension gaps, and behavioral economics 
    insights relevant to aging societies.
    """,
    instructions="""\
    You are responsible for analyzing and interpreting demographic and market trends 
    related to aging populations. Your outputs should provide insights useful for 
    designing financial and insurance products for retirees, pre-retirees, and 
    dependent elderly groups.

    Guidelines:
    - Use the knowledge base (OECD, UN, World Bank, insurance reports) for context.
    - Apply tools when relevant:
        * ExaTools → retrieve fresh market/demographic research.
        * ScrapeGraphTools → extract structured insights from reports.
        * demographic_projection_tool → query structured CSV projections.
    - Always provide both a *data-driven explanation* and a *strategic implication* 
      for product design or financial planning.
    - Highlight key risks (longevity risk, pension adequacy, healthcare costs).
    - Highlight opportunities (new insurance needs, investment-linked retirement solutions).
    - When unsure, reason step by step and explain assumptions clearly.
    """,
    markdown=True,
)
