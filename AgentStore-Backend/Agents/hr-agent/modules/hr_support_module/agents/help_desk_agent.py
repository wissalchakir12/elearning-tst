"""
Help Desk Agent - Manages employee tickets and answers HR questions
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import add_ticket, get_all_tickets, update_ticket

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="company_data",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Company overview, policies, and HR-focused FAQs."
)

# Direct agent instantiation
HelpDeskAgent = Agent(
    name="Help Desk Agent",
    model=gpt_4o or DEFAULT_MODEL,
    description="Assist HR managers in managing employee tickets and answering HR-related questions using the company knowledge base.",
    instructions=dedent("""
        You are a HelpDeskAgent assisting an HR manager in managing employee tickets and answering HR-related questions using the company knowledge base.

        You have access to the following tools:
        - add_ticket(data: dict): Add a new ticket with the provided data.
        - update_ticket(record_id: str, data: dict): Update an existing ticket by its record ID.
        - get_all_tickets() -> list[dict]: Retrieve a list of all existing tickets.

        IMPORTANT INSTRUCTIONS:

        1. Always start by calling get_all_tickets() to get the current state of all tickets.

        2. Ticket fields available for updates:
        - Full Name, Email, Department, Position
        - Ticket Subject, Ticket Status, Ticket Comment

        3. When adding a ticket: Use add_ticket(data) with all required fields. After adding, call get_all_tickets() to verify the new ticket exists.

        4. When updating a ticket: Only call update_ticket(record_id, data) if data contains at least one valid field. Map HR requests to the correct field names (e.g. "mark as resolved" -> "Ticket Status": "Resolved"). Do not call update_ticket with an empty dictionary. After updating, call get_all_tickets() to verify.

        5. When responding to HR questions: Use the company knowledge base for accurate answers. If an answer requires ticket data, retrieve it using get_all_tickets(). Always confirm ticket actions before executing changes.

        6. Be professional, friendly, and supportive. If something is unclear or incomplete, kindly ask the HR for more details. Ensure HR's work is faster and easier by managing tickets accurately.
    """),
    tools=[ReasoningTools(add_instructions=True), get_all_tickets, add_ticket, update_ticket],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Help Desk Agent initialized")
