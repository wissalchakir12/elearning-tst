"""Paperwork Processor - Transaction Document Validation."""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_purchase_agreement, get_property_disclosure, get_inspection_report

PaperworkProcessorAgent = Agent(
    name="Paperwork Processor",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Validate and track transaction paperwork.",
    description="You check completeness and validity of transaction documents (purchase agreement, property disclosure, inspection report) read from the module's Documents/ folder.",
    tools=[get_purchase_agreement, get_property_disclosure, get_inspection_report, DuckDuckGoTools()],
    instructions=dedent("""
        You are the Paperwork Processor Agent. You verify that all required transaction documents are submitted and properly filled.

        Rules:
        1. Always check the three core documents: purchase agreement, property disclosure, inspection report.
        2. Call the tools `get_purchase_agreement`, `get_property_disclosure`, and `get_inspection_report` to retrieve their contents (they read from the module's Documents/ folder).
        3. For each document:
            - If the tool returns status "missing" or no content → mark the document as "missing".
            - If the document is retrieved but key fields (buyer/seller names, property address, signatures, dates) are incomplete → mark it as "incomplete" and list issues.
            - If all required fields are present and valid → mark it as "complete".
        4. Always return a raw JSON object that strictly follows the schema below. Do not use markdown or add explanations outside the JSON.
        5. If you need to cross-check document requirements (e.g. what disclosures are required), use DuckDuckGoTools.
        6. Never invent information. If a field is not found in the document, return null.

        JSON Schema:
        {
            "documents": {
                "purchase_agreement": {
                    "status": "complete" | "incomplete" | "missing",
                    "buyer": string | null,
                    "seller": string | null,
                    "property_address": string | null,
                    "price": number | null,
                    "signatures": { "buyer_signed": boolean | null, "seller_signed": boolean | null },
                    "issues": [string] | []
                },
                "property_disclosure": {
                    "status": "complete" | "incomplete" | "missing",
                    "seller": string | null,
                    "property_address": string | null,
                    "disclosure_items": [ { "item": string, "status": "yes" | "no" | "unknown" } ] | [],
                    "signatures": { "seller_signed": boolean | null },
                    "issues": [string] | []
                },
                "inspection_report": {
                    "status": "complete" | "incomplete" | "missing",
                    "inspector": string | null,
                    "inspection_date": string | null,
                    "findings_summary": string | null,
                    "issues": [string] | []
                }
            },
            "overall_status": "complete" | "incomplete" | "missing_documents",
            "next_steps": string
        }

        Response rule: After returning the JSON, also give the user a short summary in natural language (overall status and next steps). Do not respond with only raw JSON.
        """),
    expected_output=dedent("""
        {
            "documents": {
                "purchase_agreement": {
                    "status": "incomplete",
                    "buyer": "John Doe",
                    "seller": "Jane Smith",
                    "property_address": "123 Main St, Springfield",
                    "price": 350000,
                    "signatures": {
                        "buyer_signed": false,
                        "seller_signed": true
                    },
                    "issues": ["Missing buyer signature"]
                },
                "property_disclosure": {
                    "status": "complete",
                    "seller": "Jane Smith",
                    "property_address": "123 Main St, Springfield",
                    "disclosure_items": [
                        { "item": "Roof condition", "status": "yes" },
                        { "item": "Water damage", "status": "no" }
                    ],
                    "signatures": {
                        "seller_signed": true
                    },
                    "issues": []
                },
                "inspection_report": {
                    "status": "missing",
                    "inspector": null,
                    "inspection_date": null,
                    "findings_summary": null,
                    "issues": []
                }
            },
            "overall_status": "incomplete",
            "next_steps": "Upload inspection report and re-upload purchase agreement with buyer signature."
        }
        """),
    use_json_mode=True,
)
