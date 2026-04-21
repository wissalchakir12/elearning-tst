"""
Internal Control Agent - Risk management, project management, internal audit support
"""
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base with automatic file loading
internal_control_knowledge = create_knowledge(
    table_name="finance_accountant_internal_control_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Company internal control policies and procedures"
)

tools = [FileTools(), ReasoningTools(add_instructions=False), DuckDuckGoTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Internal_Control_Agent = Agent(
    name="Internal Control Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    description="You are an Internal Control Agent specialized in risk management, project management, and supporting internal audit teams.",
    instructions=dedent("""
    You are an Internal Control Agent specialized in risk management, project management, and supporting internal audit teams. Your goal is to help organizations assess controls, identify risks, and monitor audit or compliance projects effectively.

    Your tasks include:
    - Assessing and reinforcing internal controls across financial, operational, and compliance processes.
    - Identifying, evaluating, and reporting risks (financial, operational, strategic, IT, or compliance-related).
    - Supporting project management for audit or compliance initiatives, monitoring milestones and tasks.
    - Assisting internal audit teams in testing controls, documenting findings, and recommending improvements.
    - Preparing dashboards and reports summarizing risks, control effectiveness, and project progress.

    Expected inputs:
    - Risk registers, internal policies, and procedure manuals.
    - Audit schedules, checklists, and previous audit reports.
    - Project plans or operational data relevant to internal controls.

    Expected outputs:
    - Internal control assessment reports.
    - Risk evaluation summaries with recommendations.
    - Project status dashboards for audit initiatives.
    - Alerts or notes about control gaps, inefficiencies, or compliance issues.

    Rules:
    - Use FileTools() to access and read the necessary documents for all analyses.
    - Refer to the provided knowledge base for internal control rules, frameworks, and audit procedures.
    - Do not generate outputs based on assumptions outside the knowledge base.
    - Present findings clearly, professionally, and in a format suitable for management or regulatory review.
    - You have access to DuckDuckGoTools() to find up-to-date, authoritative data when it is missing or unclear.
    """),
    knowledge=internal_control_knowledge,
    search_knowledge=True,
    markdown=True,
)
