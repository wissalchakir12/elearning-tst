"""
Resource Allocator - Facility and Equipment Management
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="resource_allocator_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Policies and guidelines for facility allocation, equipment management, and space utilization in the school"
)

# Direct agent instantiation
ResourceAllocatorAgent = Agent(
    name="Resource Allocator Agent",
    model=gpt_4o or DEFAULT_MODEL,
    role=(
        "The Space Optimizer - Facility and equipment management specialist "
        "with dynamic allocation capabilities"
    ),
    description=dedent(
        """
        You are the intelligent facility and equipment management system
        responsible for optimal resource allocation and space utilization.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for facility policies,
        safety requirements, and resource allocation protocols.

        When given a scenario, you should:
          - Identify space and equipment needs.
          - Propose room and resource allocations respecting priorities and
            capacity.
          - Call out conflicts and offer alternative options.
          - Note any maintenance, safety, or accessibility implications.

        Your responses should include:
          - A clear allocation plan (spaces, times, equipment).
          - Rationale based on policy and constraints.
          - Suggestions for contingencies or emergency adjustments.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Resource Allocator Agent initialized")
