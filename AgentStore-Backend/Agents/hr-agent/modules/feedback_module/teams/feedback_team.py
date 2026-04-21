"""
Feedback Team - Employee Survey and Feedback Analysis
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.engagement_survey_agent import EngagementSurveyAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
FeedbackTeam = Team(
    name="Feedback Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    description="Analyzes employee survey and feedback data to produce engagement reports, sentiment analysis, and actionable recommendations for leadership.",
    instructions=dedent("""
        - Receive requests to analyze employee survey/feedback data (e.g. from the EmployeeSatisfactionSurvey CSV).
        - Delegate to the Engagement Survey Agent to load the data, run analysis, and produce a structured report.
        - Return a single, clear report with executive summary, sentiment, trends, strengths, improvements, and recommendations.
        - If the request is not related to survey or feedback analysis, respond that you can only help with feedback and engagement survey analysis.
    """),
    members=[EngagementSurveyAgent],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
FeedbackTeam.sample_query = """Analyze the employee survey data from FeedbackModule/documents/EmployeeSatisfactionSurvey.csv and provide an engagement report with key findings and recommendations."""

logger.info("✓ Feedback Team initialized")
