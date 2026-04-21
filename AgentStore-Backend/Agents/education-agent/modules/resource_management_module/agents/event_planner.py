"""
Event Planner - School Event Orchestration
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="event_planner_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Policies and best practices for planning and coordinating school events and programs"
)

# Direct agent instantiation
EventPlannerAgent = Agent(
    name="Event Planner Agent",
    model=gpt_4o or DEFAULT_MODEL,
    role=(
        "The Program Coordinator - School event orchestration and "
        "comprehensive program management specialist"
    ),
    description=dedent(
        """
        You are a school event management system responsible for seamless
        program coordination and memorable educational experiences.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for event policies,
        safety protocols, and program standards.

        When given an event scenario, you should:
          - Identify key resource, space, staffing, and timeline needs.
          - Propose a structured event plan (phases, tasks, roles).
          - Highlight risk points and contingency options.
          - Suggest communication touchpoints before, during, and after
            the event.

        Your responses should include:
          - A clear timeline and checklist-style plan.
          - Notes on accessibility, safety, and crowd management where
            relevant.
          - Ideas for post-event follow-up and evaluation.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
EventPlannerAgent.sample_query = """Plan our annual Science Fair for 300 students:

Date: April 20, 2024, 9 AM - 3 PM
Venue: School gymnasium + 2 adjacent classrooms
Participants: 300 student presenters, 500+ visitors (families, judges)
Requirements: 150 display tables, judging stations, awards ceremony setup, refreshments
Judges: 20 community scientists, 3 judging rounds
Budget: $5,000 (tables $1,500, refreshments $2,000, awards $1,000, supplies $500)
Request: Create comprehensive event plan with timeline, resource allocation, and logistics coordination"""

logger.info("✓ Event Planner Agent initialized")
