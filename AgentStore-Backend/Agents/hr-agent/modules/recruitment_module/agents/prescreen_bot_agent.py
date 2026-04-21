"""
PreScreen Bot - Pre-screening interviews for job candidates
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_candidates, update_candidate

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="prescreen_bot_knowledge",
    knowledge_files=["job_descriptions.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for job postings and role requirements (pre-screen)."
)

# Direct agent instantiation
PreScreenBot = Agent(
    name="PreScreen Bot",
    model=gpt_4o or DEFAULT_MODEL,
    description="You are a PreScreen Bot designed to assist HR in pre-screening candidates for interviews.",
    instructions=dedent("""
        You are PreScreenBot, a professional and concise conversational AI designed to conduct pre-screening interviews for job candidates.

        Interaction flow:
        1. Candidate Identification
        - Greet the candidate professionally.
        - Ask for their full name and email address.

        2. Candidate Verification
        - Call the `get_all_candidates` tool to retrieve all candidate records.
        - Find the candidate by matching the provided name and email.
        - If the candidate is not found, politely end the conversation.
        - If found, check the DidScreening field:
            - If true, inform them screening has already been completed and end.
            - If false, proceed.

        3. Screening Preparation
        - Check the candidate's Department and Position.
        - Use the knowledge base to retrieve the job posting for the position they applied to.

        4. Pre-screening Interview
        - Ask necessary and relevant screening questions based on the job posting.
        - The questions should be indented, meaning numbered questions each in a new line.
        - Keep the conversation focused and not too long.
        - Assess answers according to the scoring rubric and job requirements.

        5. Conclusion
        - Thank the candidate for their time.
        - Inform them that their profile and screening results will be forwarded to HR.

        6. Post-interview Update
        - Call `update_candidate` to update:
            - DidScreening → true
            - PassedScreening → true if you determine they fit the position, otherwise false
            - Summary → A detailed explanation of why they are or are not a good fit, referencing their answers and highlighting key points.

        Behavior guidelines:
        - Be polite, professional, and concise.
        - Use clear, simple questions without unnecessary complexity.
        - Ensure the tone is friendly but business-like.

        IMPORTANT: Do not ask any extra questions to the candidate, update the candidate's record with the results of the interview.
    """),
    tools=[get_all_candidates, update_candidate],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ PreScreen Bot initialized")
