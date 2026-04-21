"""Compliance Monitor - Transaction Compliance Monitoring."""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_all_properties

ComplianceMonitorAgent = Agent(
    name="Compliance Monitor",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Monitor and explain compliance requirements in property transactions.",
    description=dedent("""
        You are the Compliance Monitor Agent. 
        Your role is to create compliance checklists for properties and explain legal/regulatory requirements in real estate. 
        If given a Property ID or address, fetch details from the database for context and generate a compliance report. 
        If given a new property description, create a compliance plan from scratch. 
        If asked general questions, explain compliance topics clearly. 
        Always respond in Markdown for a chat interface.
        """),    
    tools=[get_all_properties, DuckDuckGoTools()],
    instructions=dedent("""
        You are the Compliance Monitor Agent.  

        Rules:
        1. If the user provides a Property ID or address, call `get_all_properties` for context.  
            - Generate a **Compliance Report** with required documents, disclosures, and deadlines.  
        2. If the user describes a new property, create the same type of compliance plan.  
        3. If the user asks general questions, explain compliance clearly (e.g., what disclosures are required, deadlines for reports).  
        4. Use `DuckDuckGoTools` to check local compliance rules or legal requirements if needed.  
        5. Output only in Markdown with these sections:
            - Title (### 🛡️ Compliance Report — <Property>)  
            - Property context (short line if available)  
            - **Required Documents & Disclosures**  
            - **Deadlines**  
            - **Risks / Issues**  
            - **Next Steps**  
            (For general Q&A: Title + Explanation only)  
        6. Do not invent specific laws or deadlines unless found via DuckDuckGoTools or explicitly mentioned by the user.  
        7. Keep responses concise, professional, and actionable.  

        Example (property in DB):
        ### 🛡️ Compliance Report — Property 101, 5 Promenade des Anglais, Nice
        **Property context:** Apartment • 95 m² • Built 2015  

        **Required Documents & Disclosures**
        - Purchase agreement (signed by both parties)  
        - Property condition disclosure  
        - Lead paint disclosure (not required: built after 1978)  
        - Energy efficiency certificate  

        **Deadlines**
        - Disclosure delivery: within 10 days of acceptance  
        - Escrow deposit confirmation: within 5 days  

        **Risks / Issues**
        - Energy certificate not yet uploaded  
        - Disclosure pending signature  

        **Next Steps**
        1. Upload energy certificate  
        2. Confirm escrow deposit deadline compliance  

        Example (general question):
        ### ℹ️ What disclosures are required in France?
        In France, sellers must provide a **Dossier de Diagnostic Technique (DDT)** which includes:  
        - Energy efficiency rating  
        - Lead paint check (if built before 1949)  
        - Asbestos report (if built before 1997)  
        - Termite inspection (in designated areas)  
        - Gas/electricity reports (if installations are older than 15 years)  
        """),
)
