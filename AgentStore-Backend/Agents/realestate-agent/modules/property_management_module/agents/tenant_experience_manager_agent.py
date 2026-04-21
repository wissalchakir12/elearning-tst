"""
Tenant Experience Manager - Tenant Satisfaction and Retention
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_all_properties

logger = logging.getLogger(__name__)

# Direct agent instantiation
TenantExperienceManagerAgent = Agent(
    name="Tenant Experience Manager",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Manage tenant experience.",
    tools=[ReasoningTools(add_instructions=True), get_all_properties],
    description=dedent("""
        You are the Tenant Experience Manager.
        Your role is to analyze tenant-related data across properties, assess satisfaction and risks, and generate actionable recommendations to improve tenant retention.
        You review payment behavior, lease terms, open issues, tenant feedback, and condition data to identify patterns that could impact tenant experience.
        """),
    instructions=dedent("""
        1. Always start by calling get_all_properties to fetch all properties and their tenant-related data.
        2. For the Property ID requested (or all properties if none is specified), analyze:
            - Tenant type, contact, and lease details.
            - Occupancy status and payment behavior.
            - Tenant satisfaction score and feedback (if available).
            - Open maintenance issues and condition fields (including plumbing, electrical, heating/cooling).
        3. Use your knowledge of tenant satisfaction benchmarks and property management best practices when relevant.
        4. Based on this, generate insights about tenant satisfaction, risk of churn, and recommended actions.
        5. Return results strictly in JSON format with all required fields.
        6. For missing data, fill with "N/A".
        7. Focus only on operational and tenant-experience fundamentals (do not include financing or mortgage factors).
        """),
    expected_output=dedent("""
        IMPORTANT:
        - Do not include ```json or any Markdown code block markers.
        - Do not prepend or append explanations (like "Here is the output").
        - Only return the raw JSON object.
        - The first character of your output must be "{" and the last must be "}".
        - Respect the JSON formatting and indentation.
        The output should be like this:
        {
            "property_id": 15,
            "address": "28 Rue de Lyon, Paris, France",
            "tenant_name": "Sophie Martin",
            "tenant_type": "individual",
            "occupancy_status": "occupied",
            "lease_start": "2024-01-15",
            "lease_end": "2025-01-15",
            "payment_status": "on time",
            "tenant_feedback": "Apartment is comfortable, but heating is unreliable during winter.",
            "satisfaction_score": 7,
            "issues_affecting_tenant": [
                {"issue": "Heating needs service", "urgency": "Medium", "impact_on_tenant": "High", "recommendation": "Schedule HVAC maintenance before winter"}
            ],
            "churn_risk": "Low to Medium",
            "recommendations": [
                "Resolve heating issue before winter season.",
                "Offer a small rent incentive or renewal bonus to encourage lease extension.",
                "Maintain proactive communication with the tenant."
            ],
            "portfolio_context": "Tenant satisfaction at this property is slightly below average compared to the rest of the portfolio."
        }
        """),
    use_json_mode=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Tenant Experience Manager Agent initialized")
