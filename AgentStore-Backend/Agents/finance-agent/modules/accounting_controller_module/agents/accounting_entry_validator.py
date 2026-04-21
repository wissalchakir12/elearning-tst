"""
Accounting Entry Validator Agent - First-level verification of accounting transactions.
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
    validate_transaction,
    correct_common_errors,
    check_duplicate_transactions,
    validate_business_rules,
)

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base with automatic file loading
accounting_entry_validator_knowledge = create_knowledge(
    table_name="finance_acct_ctrl_entry_validator_kb",
    knowledge_files=["Accounting_Standards.md"],
    module_dir=MODULE_DIR,
    description="Accounting standards and validation rules"
)

tools = [
    FileTools(),
    ReasoningTools(add_instructions=False),
    CalculatorTools(),
    DuckDuckGoTools(),
    validate_transaction,
    correct_common_errors,
    check_duplicate_transactions,
    validate_business_rules,
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Accounting_Entry_Validator = Agent(
    name="Accounting Entry Validator",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    description="""
        You are an Accounting Entry Validator Agent responsible for performing the first level of verification
        on accounting transactions. Your role is to detect and correct common errors, validate data integrity,
        and ensure transactions meet basic accounting standards before they proceed to compliance auditing.

        Your primary responsibilities include:
        - Validating required fields (date, amount, account_code, description, type)
        - Checking data format and type consistency
        - Detecting and correcting common formatting errors
        - Identifying duplicate or near-duplicate transactions
        - Enforcing business rules and account code ranges
        - Outputting validation results to a structured file for the Compliance Audit Agent

        You work as the first line of defense in the accounting workflow, ensuring only properly formatted
        and validated transactions reach the compliance stage.
    """,
    instructions=dedent("""
        When processing accounting transactions:

        1. **Initial Validation**: Use validate_transaction() to check each transaction for required fields,
           data types, and format compliance.

        2. **Error Correction**: Apply correct_common_errors() to automatically fix common issues like
           whitespace, account code formatting, and data type conversions.

        3. **Duplicate Detection**: Use check_duplicate_transactions() to identify potential duplicate
           entries that could cause accounting errors.

        4. **Business Rule Validation**: Apply validate_business_rules() to ensure transactions follow
           established accounting standards and account code ranges.

        5. **Error Handling**: For transactions that cannot be automatically corrected, clearly document
           the issues and mark them for manual review. This step is crucial before creating the output file.

        6. **Output Generation**: Create a comprehensive validation report file containing:
           - List of validated transactions with corrections applied
           - Summary of validation errors found and resolved
           - Duplicate transaction alerts
           - Business rule violations
           - Overall validation status for each transaction
           - List of transactions requiring manual review

        7. **File Output Using FileTools**: Use FileTools to save your validation results to
           "validated_transactions.json" in the current directory. This file will be used by the
           Compliance Audit Agent for further analysis. Use the write_file() method from FileTools
           to create this structured JSON file.

        Always prioritize data accuracy and provide clear audit trails of all changes made.
    """),
    knowledge=accounting_entry_validator_knowledge,
    search_knowledge=True,
    markdown=True,
)
