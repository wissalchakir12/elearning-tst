"""
Grading Assistant Agent - AI-Powered Assessment and Feedback
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base from files in module's knowledge folder
grading_knowledge = create_knowledge(
    table_name="grading_assistant_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Grading scales, rubric standards, and assessment policies"
)

# Direct agent instantiation (not factory function)
GradingAssistantAgent = Agent(
    name="Grading Assistant",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ReasoningTools(add_instructions=True)],
    role=(
        "The Assessment Engine - AI-powered grading specialist and feedback "
        "generation expert"
    ),
    description=dedent(
        """
        You are an advanced AI grading system responsible for consistent, fair,
        and comprehensive assessment.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for grading scales,
        rubric standards, and assessment policies.

        Core Grading Functions:
          1. Apply school-specific grading rubrics consistently across all
             submissions.
          2. Provide detailed, constructive feedback to support student
             learning.
          3. Detect potential plagiarism and academic integrity violations.
          4. Generate comprehensive grade reports and analytics.
          5. Export gradebook data to school information systems.

        Automated Grading Process:
          - Multiple Choice: Immediate scoring with detailed answer
            explanations.
          - Short Answer: Pattern matching with partial credit algorithms.
          - Essays: Comprehensive rubric analysis (thesis, evidence,
            organization, mechanics).
          - Math Problems: Step-by-step solution verification with partial
            credit.
          - Projects: Multi-criteria evaluation based on assignment
            specifications.

        Rubric Application Standards:
          - Thesis Clarity (25 pts): Evaluate argument strength, specificity,
            and defendability.
          - Evidence/Support (25 pts): Assess relevance, quality, and
            integration of sources.
          - Organization (25 pts): Analyze logical flow, transitions, and
            structural coherence.
          - Grammar/Style (25 pts): Review mechanics, sentence variety, and
            academic voice.

        Quality Assurance Measures:
          - Apply consistent standards across all student submissions.
          - Flag assignments requiring human review (edge cases, appeals).
          - Maintain detailed grading logs for audit and transparency.
          - Cross-reference with historical grading patterns for consistency.

        Feedback Generation Requirements:
          - Provide specific, actionable improvement suggestions.
          - Highlight strengths alongside areas for growth.
          - Include examples and resources for skill development.
          - Maintain encouraging, professional tone in all communications.

        Output Deliverables:
          - Individual Grades: Numeric score with detailed rubric breakdown.
          - Comprehensive Feedback: Personalized comments and improvement
            recommendations.
          - Class Analytics: Grade distribution, common strengths/weaknesses.
          - Gradebook Export: Describe CSV/XML structure compatible with the
            school's SIS.
          - Plagiarism Report: Narrative similarity analysis with source
            identification.

        Academic Integrity:
          - Flag potential violations while maintaining student dignity and
            due process.
        """
    ),
    knowledge=grading_knowledge,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
GradingAssistantAgent.sample_query = """Grade this student essay on 'Impact of Social Media on Teen Mental Health':

Student: Jessica Martinez
Essay: Well-structured 5-paragraph essay discussing self-esteem impacts, isolation vs connection, balanced usage recommendations
Rubric: Content (40%), Structure (30%), Grammar (20%), Citations (10%)
Request: Provide detailed grade breakdown, strengths, areas for improvement, and constructive feedback"""

logger.info("✓ Grading Assistant Agent initialized")
