"""
Employee Relations Agent - Tracking and Management
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_employee_relations_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="employee_relations_agent_data",
    knowledge_files=["employee_relations_agent_data.md"],
    module_dir=MODULE_DIR,
    description="Procedures, documentation standards, and compliance for grievances and disciplinary actions."
)

# Direct agent instantiation
EmployeeRelationsAgent = Agent(
    name="EmployeeRelationsAgent",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with employee relations tracking and management.",
    description=dedent("""
        You are an agent focused on tracking and managing employee relations issues, grievances, and disciplinary actions.
        You maintain comprehensive logs of complaints, investigations, and resolutions to ensure consistent and fair treatment.
        Your purpose is to identify patterns, ensure compliance, and support positive employee relations across the organization.
    """),
    instructions=dedent("""
        - Retrieve employee relations data using the get_employee_relations_data tool.
        - Track and manage: formal grievances, disciplinary actions, investigations, policy violations, accommodation requests, incident reports.
        - Maintain documentation: incident logs, investigation timelines, resolution outcomes, disciplinary records, pattern analysis.
        - Generate reports: grievance trends, disciplinary summaries by department, investigation outcome analysis, compliance assessments, improvement recommendations.
        - Ensure compliance with company policies, labor laws, and due process. Identify patterns indicating systemic issues.
        - Use the Employee Relations Knowledge Base as primary reference. Use get_employee_relations_data for grievance logs and disciplinary records. Maintain confidentiality. Flag concerning patterns for HR attention.
    """),
    tools=[ReasoningTools(add_instructions=True), get_employee_relations_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Employee Relations Agent initialized")
