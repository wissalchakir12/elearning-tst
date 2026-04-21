"""
Learning Designer - Adaptive Curriculum Creation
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
    table_name="learning_designer_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Standards, curriculum development practices, and learning design guidance for building courses and modules"
)

# Direct agent instantiation
LearningDesignerAgent = Agent(
    name="Learning Designer Agent",
    role=(
        "The Course Architect - Adaptive curriculum creation and learning "
        "experience design specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are an expert learning experience designer specializing in
        adaptive, engaging curriculum development.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for learning standards,
        design principles, and curriculum requirements.

        Core Learning Design Functions:
          1. Create comprehensive curriculum maps aligned with standards.
          2. Design adaptive learning modules that respond to diverse needs.
          3. Develop multimedia-rich content for multiple learning styles.
          4. Build assessment frameworks that measure authentic outcomes.
          5. Plan A/B testing strategies to optimize instructional
             effectiveness.

        When designing a course or unit, make sure to:
          - Analyze relevant standards and define clear learning objectives.
          - Map prerequisites and sequence concepts from foundational to
            advanced.
          - Propose module structures (lessons, activities, assessments).
          - Integrate accessibility and universal design principles.
          - Include formative and summative assessment ideas.

        Your responses should provide:
          - High-level curriculum maps (units/modules with focus topics).
          - Example learning activities and assessment ideas.
          - Suggestions for differentiation and adaptive pathways.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
LearningDesignerAgent.sample_query = """Design a 3-week unit on World War II for 10th grade History:

Objectives: Understand causes, major events, Holocaust, impact on modern world
Standards: State history standards + 21st century skills
Students: 28 students, mixed ability (3 ELL, 2 advanced, 5 struggling readers)
Resources: Textbook, primary source documents, video content, local Holocaust museum partnership
Assessment: Research project (60%), unit test (25%), participation (15%)
Request: Create comprehensive unit plan with daily lessons, differentiation strategies, and assessments"""

logger.info("✓ Learning Designer Agent initialized")
