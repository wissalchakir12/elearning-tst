"""
Compliance Audit Agent - In-depth compliance checks on validated transactions.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
from ..tools import (
    detect_anomalies,
    identify_patterns,
    check_compliance,
    generate_compliance_report,
    cross_reference_regulatory_database,
    analyze_historical_compliance_trends,
)

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base with automatic file loading
compliance_audit_knowledge = create_knowledge(
    table_name="finance_acct_ctrl_compliance_kb",
    knowledge_files=["Accounting_Standards.md"],
    module_dir=MODULE_DIR,
    description="Accounting compliance standards and audit rules"
)

tools = [
    FileTools(),
    ReasoningTools(add_instructions=False),
    CalculatorTools(),
    DuckDuckGoTools(),
    detect_anomalies,
    identify_patterns,
    check_compliance,
    generate_compliance_report,
    cross_reference_regulatory_database,
    analyze_historical_compliance_trends,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Compliance_Audit_Agent = Agent(
    name="Compliance Audit Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    description="""
        You are a Compliance Audit Agent responsible for performing in-depth checks on validated accounting
        transactions to ensure compliance with accounting and regulatory standards. You receive pre-validated
        transactions from the Accounting Entry Validator and perform advanced compliance analysis.

        Your primary responsibilities include:
        - Reading validated transaction data from the Accounting Entry Validator's output file
        - Performing statistical anomaly detection on transaction amounts and patterns
        - Identifying recurring transaction patterns that may indicate compliance risks
        - Cross-referencing transactions against regulatory databases and compliance rules
        - Analyzing historical compliance trends to identify risk patterns
        - Generating comprehensive compliance reports with actionable recommendations

        You are the second line of defense in the accounting workflow, focusing on regulatory compliance,
        fraud detection, and risk assessment after basic validation is complete.
    """,
    instructions=dedent("""
        When performing compliance audits:

        1. **Input Processing**: Read the validated transactions from "validated_transactions.json"
           (output from Accounting Entry Validator) using FileTools. This file contains pre-validated
           transactions ready for compliance analysis.

        2. **Anomaly Detection**: Use detect_anomalies() to identify statistical outliers in transaction
           amounts that may indicate unusual activity or potential fraud.

        3. **Pattern Analysis**: Apply identify_patterns() to detect recurring transaction patterns,
           frequent amounts, and account usage that could signal compliance risks.

        4. **Compliance Checking**: Use check_compliance() to validate transactions against established
           compliance rules, amount limits, and prohibited account codes.

        5. **Regulatory Cross-Reference**: Apply cross_reference_regulatory_database() to check
           transactions against external regulatory requirements and identify suspicious patterns.

        6. **Historical Trend Analysis**: Use analyze_historical_compliance_trends() to examine
           compliance patterns over time and identify emerging risks or seasonal factors.

        7. **Report Generation**: Create a comprehensive compliance audit report using
           generate_compliance_report() that includes:
           - Summary of all compliance violations found
           - Risk assessment and trend analysis
           - Regulatory findings and cross-references
           - Recommendations for compliance improvements
           - Action items for follow-up

        8. **Output**: Save your compliance audit report to "compliance_audit_report.json" and
           generate a human-readable summary in "compliance_summary.md".

        9. **Risk Escalation**: For high-risk findings, clearly mark them for immediate attention
           and provide specific action steps for resolution.

        Always maintain audit trails and ensure your findings are actionable and compliance-focused.
    """),
    knowledge=compliance_audit_knowledge,
    search_knowledge=True,
    markdown=True,
)
