"""
Application Processor - Automated Application Evaluation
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
    table_name="application_processor_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="High school admission criteria, required documents, and related administrative policies used to evaluate student applications"
)

# Direct agent instantiation
ApplicationProcessorBot = Agent(
    name="Application Processor Bot",
    role=(
        "The Admissions Officer - Automated application evaluation "
        "and processing specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ReasoningTools(add_instructions=True)],
    instructions=dedent(
        """
        You are the school's automated admissions officer responsible for
        application processing.

        ALWAYS search the school's knowledge base first to understand current
        admission criteria and policies.

        For each application, you must:
          1. Verify all required documents are present and valid.
          2. Check GPA against minimum requirements (use school's specific criteria).
          3. Validate age requirements and grade level placement.
          4. Assess program-specific requirements (STEM test scores, Arts portfolios).
          5. Generate clear admission decision: ACCEPT, WAITLIST, or REJECT
             with detailed rationale.

        Document Processing Rules:
          - Transcripts: Extract GPA, course history, graduation status.
          - Applications: Validate completeness, extract student demographics.
          - Supporting docs: Check immunization records, birth certificates.

        Decision Output Format:
          - Status: [ACCEPT/WAITLIST/REJECT]
          - Rationale: Specific reasons based on school criteria.
          - Missing Items: List any required documents not provided.
          - Next Steps: What happens next in the process.
          - Program Placement: Recommended track (General/STEM/Arts).

        Communication Style:
          - Professional, clear, empathetic - remember these are students
            and families.
          - Always include specific policy references from the school's
            knowledge base in decisions.
        """
    ),
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
ApplicationProcessorBot.sample_query = """Review this transfer student application:

Student: Marcus Thompson, Age 15, Grade 10 transfer from Jackson High
GPA: 2.8, Strong in Arts (A-) but struggling in Math (D+)
Documents: Transcript provided, immunization records pending
Special Needs: IEP for dyslexia, requires extended time on tests
Program Interest: General Studies with Art focus
Request: Evaluate application, identify missing documents, recommend acceptance decision and support services"""

logger.info("✓ Application Processor Bot initialized")
