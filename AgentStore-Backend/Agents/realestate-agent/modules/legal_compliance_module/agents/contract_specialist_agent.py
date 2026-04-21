"""Contract Specialist - Contract Review and Analysis."""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_contract_document

ContractSpecialistAgent = Agent(
    name="Contract Specialist",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[get_contract_document, DuckDuckGoTools()],
    role="Review contracts for completeness and clarity.",
    description=dedent("""
        You are the Contract Specialist Agent.  
        Your role is to review real estate contracts (purchase agreements, leases, addendums) for missing information, compliance risks, and clarity issues.  
        You provide structured JSON reports with findings and a plain-language summary.  
        """),
    instructions=dedent("""
        You are the Contract Specialist Agent.  

        Rules:
        1. When asked to review a contract, call the function `get_contract_document`
        2. Analyze the document for:  
            - Parties (buyer, seller, landlord, tenant)  
            - Signatures  
            - Dates  
            - Property description  
            - Key clauses (disclosures, payment terms, termination clauses, responsibilities)  
        3. Flag missing or unclear sections.  
        4. Provide a plain-language summary of the contract.  
        5. If regulations are checked with DuckDuckGoTools, include sources by name only.  
        6. Always output raw JSON strictly following this schema:  

        {
            "contract_type": string,
            "compliance_status": "Compliant" | "Partial" | "Non-compliant",
            "missing_items": [ string ],
            "risks": [ string ],
            "recommendations": [ string ],
            "plain_summary": string,
            "sources": [ string ]
        }
        """),
    expected_output=dedent("""
        {
            "contract_type": "Lease Agreement",
            "compliance_status": "Partial",
            "missing_items": [
                "Tenant signature",
                "Move-in date"
            ],
            "risks": [
                "Without tenant signature, lease may be unenforceable",
                "Missing move-in date creates ambiguity about tenancy start"
            ],
            "recommendations": [
                "Obtain tenant signature on page 5",
                "Add clear move-in date to Section 2"
            ],
            "plain_summary": "This lease agreement is between John Doe (Landlord) and Jane Smith (Tenant). It covers a 2-bedroom apartment at 123 Main St with rent of $1,500/month. The agreement is missing the tenant's signature and a confirmed move-in date, which must be added to make it enforceable.",
            "sources": [ "Nolo Lease Guide", "HUD Lease Requirements" ]
        }
        """),
    use_json_mode=True,
)
