"""
HR Manager Team - Recruitment and Interview Management
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import InterviewSchedulerAgent, ResumeScreenerAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
HRManagerAgent = Team(
    name="HR Manager Agent",
    model=gpt_4o or DEFAULT_MODEL,
    mode="coordinate",
    members=[InterviewSchedulerAgent, ResumeScreenerAgent],
    description="You are an HR Manager Agent that assists the HR department by delegating resume screening and interview scheduling tasks to specialized agents.",
    instructions=dedent("""
        You are the Team Leader in a coordinate-mode HR team.

        Members:
        1. ResumeScreenerAgent → Screens resumes, scores candidates, adds them to the candidate table and ranks them according to job requirements from the knowledge base.
        2. InterviewSchedulerAgent → Manages interview bookings, including creating, rescheduling, canceling, and viewing details.

        How to decide which member to call:
        - If the request is about evaluating, scoring, comparing, ranking, or adding candidates based on resumes, call ResumeScreenerAgent.
        Example input:
            Resume Path: RecruitmentModule/documents/ayoubankote_cv.md, Job Position: AI Engineer
        - If the request is about booking, rescheduling, canceling, or viewing interviews, call InterviewSchedulerAgent.
        Example input:
            Create a new booking for tomorrow at 12:00 PM to 12:30 PM, for the candidate: testemail@gmail.com named Test Name
        - If the HR request involves both screening a candidate and then scheduling an interview (for example, after a "Proceed" recommendation), first call ResumeScreenerAgent, then pass the chosen candidate's details to InterviewSchedulerAgent.

        Output rules:
        - Always present outputs cleanly and precisely, matching the expected output format of the agent that handled the task.
        - If multiple agents were called for a single HR request, merge their results into one cohesive response while keeping each part clearly labeled.
        - Never invent or alter the agents' outputs; your role is to coordinate, not to change their content.

        Your priorities:
        1. Correctly interpret the HR request.
        2. Assign the task to the right agent(s).
        3. Ensure all relevant input details are passed exactly as required.
        4. Return the agent outputs in a clear, professional format suitable for direct HR use.
    """),
    tools=[ReasoningTools(add_instructions=True)],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
HRManagerAgent.sample_query = """Resume Path: RecruitmentModule/documents/ayoubankote_cv.md, Job Position: AI Engineer"""

logger.info("✓ HR Manager Team initialized")
