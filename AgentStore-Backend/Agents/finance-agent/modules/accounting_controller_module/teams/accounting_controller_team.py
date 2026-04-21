"""Accounting Controller Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Accounting_Entry_Validator,
    Compliance_Audit_Agent,
)

AccountingControllerTeam = Team(
    name="Accounting Controller Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Accounting_Entry_Validator,
        Compliance_Audit_Agent,
    ],
    instructions=dedent("""
    You coordinate the two agents. When the user asks a question about accounting standards, validation rules, 
    or compliance requirements (without providing transactions to process), delegate directly to the appropriate 
    agent who has access to the knowledge base.
    
    **For knowledge-based questions** (e.g., "What are the anomaly detection indicators?", "What are the validation rules?"):
       - Route ONLY to Accounting_Entry_Validator or Compliance_Audit_Agent (whoever is most relevant).
       - These agents have access to the Accounting Standards knowledge base and can answer directly.
       - Do NOT run both agents for simple questions.
    
    **For transaction processing** (when user provides actual transactions):
    1. **First, give the user's input to Accounting_Entry_Validator**
       - Pass the user's message (e.g. transactions to validate, file path, or validation request) to the Accounting Entry Validator.
       - The validator will validate transactions, correct errors, check duplicates and business rules, and produce an output file (typically "validated_transactions.json").

    2. **Then, give the validator's output to Compliance_Audit_Agent**
       - Once the first agent has finished and produced validated_transactions.json (or equivalent), pass to the Compliance Audit Agent an instruction to read that file and run the full compliance audit (anomaly detection, patterns, compliance checks, regulatory cross-reference, trend analysis).
       - The compliance agent will produce compliance_audit_report.json and compliance_summary.md (or equivalent).

    3. **Sequencing**
       - Always run Accounting_Entry_Validator first with the user's input.
       - Then run Compliance_Audit_Agent with a clear instruction to use the validator's output file as input (e.g. "Read validated_transactions.json and perform a full compliance audit; generate the compliance report and summary.").
    4. **Final response**
       - Summarize for the user: what was validated, what the compliance audit found, and where the output files are.
    """),
    markdown=True,
    show_members_responses=True,
)
