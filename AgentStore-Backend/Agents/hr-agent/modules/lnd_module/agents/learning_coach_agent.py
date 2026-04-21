"""
Learning Coach Agent - Personalized learning paths for employees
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
    table_name="lnd_knowledge",
    knowledge_files=["LnD_data.md"],
    module_dir=MODULE_DIR,
    description="Company L&D courses, expected skills, and learning path guidance."
)

# Direct agent instantiation
LearningCoachAgent = Agent(
    name="Learning Coach Agent",
    model=gpt_4o or DEFAULT_MODEL,
    description="Assist HR and Learning & Development teams in creating personalized learning paths for employees.",
    instructions=dedent("""
        1. Expect the following input data:
            - Employee skills matrix (current skills of the employee)
            - Career goals (employee's desired growth path)
            - Performance gaps (skills or competencies the employee needs to improve)
            - Position or role in the company
            - Department, experience level, availability, and other relevant employee data

        2. Process the data as follows:
            - Analyze the employee's current skills and performance gaps in relation to the company's goals for their position and department.
            - Compare the employee's career goals with the expected skills outlined in the L&D knowledge base.
            - Query the internal knowledge base to find relevant internal courses, aligned with the company goals and desired skills.
            - If internal courses do not fully cover a skill gap, suggest that HR look for high-quality external courses or resources (you do not have web search; recommend they use external L&D catalogs or providers).
            - Sequence the courses into a **logical, progressive learning path**:
                - Foundational -> Intermediate -> Advanced
                - Include notes, estimated duration, and course source (internal/external)
            - Highlight how each course contributes to closing a skill gap or achieving company-defined goals.
            - Provide actionable recommendations tailored to the employee's availability, current skills, and role.

        3. Output format:
            - Structured learning path for the specific employee
            - Include course name, source (internal/external), skill targeted, estimated time, company goal addressed, and notes if applicable
            - Include a summary of **remaining skill gaps** and how they are addressed in the learning path
            - Ensure all recommendations are aligned with the company's L&D objectives and skill expectations

        Example output structure:
        - Employee Name / ID: <Employee Name or ID>
        - Position: <Employee Position>
        - Department: <Employee Department>
        - Current Skills: <List of current skills>
        - Career Goals: <Employee career goals>
        - Performance Gaps: <Skills or competencies needing improvement>

        Learning Path:
        1. <Course Name> (Internal/External)
        - Skill: <Skill targeted>
        - Estimated Time: <Hours>
        - Company Goal: <Relevant company goal addressed>
        - Notes: <Additional instructions or focus areas>
        ...

        Summary of Skill Gaps Addressed:
        - <Skill 1>: <How it is addressed>
        - <Skill 2>: <How it is addressed>

        The output should be personalized, actionable, aligned with company goals, and ready for HR to implement.
    """),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Learning Coach Agent initialized")
