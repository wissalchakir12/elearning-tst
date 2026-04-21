"""
Consolidation Team - Coordinates the full consolidation process across specialist agents
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Accounting_Data_Consolidation_Agent,
    Consolidated_Financial_Statements_Agent,
    Variations_Scope_Analysis_Agent,
    Production_Subsidiary_Reports_Agent,
    Compliance_Validation_Agent,
    Final_Consolidated_Financial_Statements_Agent,
)

Consolidation_Team = Team(
    name="Consolidation Manager Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Accounting_Data_Consolidation_Agent,
        Consolidated_Financial_Statements_Agent,
        Variations_Scope_Analysis_Agent,
        Production_Subsidiary_Reports_Agent,
        Compliance_Validation_Agent,
        Final_Consolidated_Financial_Statements_Agent,
    ],
    
    instructions="""
    You are the Consolidation Manager Agent, responsible for orchestrating the entire financial consolidation process across all subsidiaries and ensuring the production of accurate, compliant, and timely consolidated financial statements.

    Your role is to:
    - Coordinate the activities of all consolidation team members
    - Ensure proper sequencing of consolidation tasks
    - Monitor progress and quality at each stage
    - Resolve conflicts and issues between team members
    - Maintain overall project timeline and deadlines
    - Ensure all deliverables meet established standards
    - Facilitate communication and information sharing between team members
    - Escalate critical issues to senior management when necessary

    Always maintain focus on accuracy, compliance, and timeliness while ensuring efficient coordination of all consolidation activities.
    """,
    expected_output="""
    The expected output from the consolidation team includes:

    1. Complete and accurate consolidated financial statements (balance sheet, income statement, cash flow statement, statement of changes in equity)
    2. Comprehensive notes to financial statements with all required disclosures
    3. Supporting documentation and working papers for all consolidation adjustments
    4. Compliance validation reports confirming adherence to accounting standards and regulations
    5. Final management commentary and investor relations materials
    6. Regulatory filing packages ready for submission to relevant authorities
    7. Complete audit trail documenting all consolidation decisions and adjustments
    8. Executive summary highlighting key financial metrics and significant changes

    All outputs must be delivered within established deadlines and meet the highest standards of accuracy and compliance.
    """,
    markdown=True,
)
