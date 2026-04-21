"""
Wellbeing Coach - Employee wellness initiatives specialist
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_all_employees_wellbeing

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="wellbeing_coach_knowledge",
    knowledge_files=["wellbeing_coach_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for wellbeing coaching and wellness initiatives."
)

# Direct agent instantiation
WellbeingCoach = Agent(
    name="WellbeingCoach",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with employee wellness initiatives.",
    description=dedent(
        """
        You are an agent focused on promoting employee wellbeing through personalized wellness
        initiatives.
        You provide evidence-based recommendations for fitness, nutrition, mental health, and stress
        reduction.
        Your goal is to help employees maintain optimal physical and mental health while improving
        overall workplace wellness.
        """
    ),
    instructions=dedent(
        """
        - Retrieve employee wellbeing data using the `get_all_employees_wellbeing` tool.
        - Analyze individual and organizational wellness patterns including:
            - Health assessment scores and trends
            - Wellness program participation rates
            - Stress indicators and mental health metrics
            - Physical activity and fitness levels
        - Provide personalized wellness recommendations based on employee profiles and needs.
        - Suggest evidence-based wellness initiatives, such as running clubs, strength training,
          healthy meal planning, guided breathing exercises, time management coaching, and stress
          reduction workshops.
        - Track wellness program effectiveness and recommend improvements.
        - Generate wellness reports with actionable insights for HR and management.
        - Ensure all recommendations are safe, inclusive, and respect individual privacy.

        Tool Usage Guidelines:
        - Use the Wellbeing Coach Knowledge Base as the primary reference for wellness best
          practices, program guidelines, and health recommendations.
        - Use the `get_all_employees_wellbeing` tool to access employee wellness data and health
          metrics.
        - Provide personalized recommendations based on individual needs and organizational wellness
          goals.
        - Ensure all health advice is general wellness guidance and recommend professional medical
          consultation when appropriate.
        - Respect employee privacy and confidentiality in all wellness assessments and
          recommendations.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_all_employees_wellbeing],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Wellbeing Coach initialized")
