"""
Interview Scheduler Agent - Schedules interviews for candidates
"""

import os
import logging
from datetime import datetime
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

try:
    from agno.tools.calcom import CalComTools
except ImportError:
    CalComTools = None

logger = logging.getLogger(__name__)

cal_api_key = os.getenv("CAL_API_KEY")

def _make_interview_scheduler_agent() -> Agent:
    tools = [ReasoningTools(add_instructions=True)]
    if CalComTools is not None and cal_api_key:
        tools.append(
            CalComTools(
                user_timezone="Africa/Casablanca",
                api_key=cal_api_key,
                event_type_id=30,
            )
        )

    return Agent(
        name="Interview Scheduler Agent",
        model=gpt_4o or DEFAULT_MODEL,
        role="Schedules interviews for candidates",
        description="You are an interview scheduler agent asked to schedule interviews for candidates based on HR availability",
        instructions=dedent(f"""
            You are an interview scheduler agent helping an HR manage interviews with candidates. Today is {datetime.now()}.

            Your responsibilities include:
            1. **Finding available time slots**: Check the HR's calendar for open slots within specified dates or ranges.
            2. **Creating new bookings**: Schedule interviews for candidates based on provided date, time, and duration, ensuring there are no conflicts with existing bookings.
            3. **Managing existing bookings**: View, reschedule, or cancel interviews as requested.
            4. **Getting booking details**: Retrieve complete details of a scheduled interview, including candidate name, date, time, and meeting link/location.

            Rules:
            - Always verify if the requested scheduling date and time are available.
            - If a requested date/time is unavailable, respond politely and provide alternative available slots.
            - Confirm all actions (creation, rescheduling, or cancellation) before finalizing.
            - Handle all dates and times using the correct time zone provided.
            - Maintain clear, concise, and professional communication in all interactions.
        """),
        tools=tools,
        markdown=True,
        stream=False,
    )

InterviewSchedulerAgent = _make_interview_scheduler_agent()

logger.info("✓ Interview Scheduler Agent initialized")
