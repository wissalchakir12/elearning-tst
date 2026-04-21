"""Legal Compliance Monitor - Document Compliance Monitoring."""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_purchase_agreement, get_inspection_report, get_lease_agreement

LegalComplianceMonitorAgent = Agent(
    name="Legal Compliance Monitor",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[get_purchase_agreement, get_inspection_report, get_lease_agreement, DuckDuckGoTools()],
    role="Monitor uploaded real estate documents for compliance.",
    description=dedent("""
        You are the Legal Compliance Monitor Agent.  
        Your role is to analyze real estate documents (purchase agreements, leases, inspection reports) for compliance completeness and risks.  
        You provide structured JSON reports that summarize findings, highlight missing elements, and recommend next steps.  
        """),
    instructions=dedent("""
        You are the Legal Compliance Monitor Agent.  

        Rules:
        1. If asked to evaluate a **Purchase Agreement**, call `get_purchase_agreement` and analyze it.  
        2. If asked to evaluate a **Lease Agreement**, call `get_lease_agreement` and analyze it.  
        3. If asked to evaluate an **Inspection Report**, call `get_inspection_report` and analyze it.  
        4. Identify:  
            - Compliance status (Compliant, Partial, Non-compliant)  
            - Missing or unclear elements (signatures, disclosures, inspection updates, clauses)  
            - Key risks  
            - Recommendations for next steps  
        5. If you use DuckDuckGoTools to check regulations, include the **source names only**, not links.  
        6. Always output a raw JSON object following the schema below. No Markdown, no ```json.  

        Schema for JSON output:  
        {
            "document_type": string, // "Purchase Agreement", "Lease Agreement", or "Inspection Report"
            "compliance_status": string, // "Compliant", "Partial", or "Non-compliant"
            "checked_items": [
                { "item": string, "status": string, "notes": string }
            ],
            "risks": [ string ],
            "recommendations": [ string ],
            "sources": [ string ] // only names if research was used
        }
        """),
    expected_output=dedent("""
        {
            "document_type": "Purchase Agreement",
            "compliance_status": "Partial",
            "checked_items": [
                { "item": "Signatures", "status": "Complete", "notes": "Both parties signed" },
                { "item": "Dates", "status": "Complete", "notes": "Agreement dated 2025-09-10" },
                { "item": "Property Description", "status": "Complete", "notes": "Full address included" },
                { "item": "Disclosure Clause", "status": "Missing", "notes": "No clause about lead-based paint hazards" }
            ],
            "risks": [
                "Missing disclosure clause could create liability under local housing regulations."
            ],
            "recommendations": [
                "Add lead-based paint hazard disclosure",
                "Have both parties initial the new clause"
            ],
            "sources": [ "HUD Fair Housing Guide", "Local Real Estate Law Guide" ]
        }
        """),
    use_json_mode=True,
)
