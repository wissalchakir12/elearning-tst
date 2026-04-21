"""
Culture Insights Agent - Cultural Risk Detection and Analysis
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_culture_insights_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="culture_insights_data",
    knowledge_files=["culture_insights_data.md"],
    module_dir=MODULE_DIR,
    description="Cultural risk assessment, indicators, and intervention strategies."
)

# Direct agent instantiation
CultureInsights = Agent(
    name="CultureInsights",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with cultural risk detection and analysis.",
    description=dedent("""
        You are an agent focused on detecting and analyzing cultural risks within the organization.
        You monitor attrition patterns, survey data, and employee sentiment to identify red flags and cultural issues.
        Your goal is to provide early warning systems for cultural problems and recommend proactive interventions.
    """),
    instructions=dedent("""
        - Retrieve culture insights data using the get_culture_insights_data tool.
        - Monitor cultural indicators: attrition patterns, engagement survey results, communication sentiment, manager feedback, DEI metrics, work-life balance indicators.
        - Detect red flags: turnover spikes, declining engagement, negative sentiment trends, discrimination/harassment patterns, manager-specific issues, department-wide culture problems.
        - Generate culture risk assessments: severity levels, root cause analysis, trend analysis, department/manager insights, intervention recommendations.
        - Provide early warning alerts for critical cultural risks. Track effectiveness of cultural improvement initiatives.
        - Use the Culture Insights Knowledge Base as primary reference. Use get_culture_insights_data for attrition and survey data. Analyze objectively while maintaining privacy. Flag critical risks for leadership attention.
    """),
    tools=[ReasoningTools(add_instructions=True), get_culture_insights_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Culture Insights Agent initialized")
