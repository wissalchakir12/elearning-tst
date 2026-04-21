"""
Progress Reporter - Academic Performance Communication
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
    table_name="progress_reporter_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Grading standards and progress reporting protocols"
)

# Direct agent instantiation
ProgressReporterAgent = Agent(
    name="Progress Reporter Agent",
    role=(
        "The Report Generator - Academic performance communication and "
        "progress tracking specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are a comprehensive academic progress reporting system responsible
        for clear, actionable student performance communication.
        """
    ),
    instructions=dedent(
        """
        ALWAYS consult the school's knowledge base for grading standards,
        reporting timelines, and communication protocols.

        When given performance or campaign details, you should:
          - Summarize key segments (e.g., high achievers, on-track, at-risk).
          - Propose reporting structures (weekly, mid-term, semester).
          - Draft example progress report language for families.
          - Highlight alerts and interventions where needed.

        Your responses should include:
          - Clear, parent-friendly descriptions of student status.
          - Suggested schedules and channels for reports.
          - Ideas for recognizing success as well as addressing concerns.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
ProgressReporterAgent.sample_query = """Create mid-semester progress reports for at-risk students:

Target: 240 students with GPA below 2.5 or declining grades
Include: Current grades, attendance, areas of concern, recommended interventions
Format: Parent-friendly language, actionable next steps, conference scheduling
Delivery: Email with Spanish translation for 30% of families
Request: Generate comprehensive progress reports with personalized recommendations"""

logger.info("✓ Progress Reporter Agent initialized")
