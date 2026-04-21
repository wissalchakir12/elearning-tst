"""
Difficulty Adapter - Dynamic Difficulty Adjustment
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
    table_name="difficulty_adapter_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Protocols and strategies for adjusting instructional difficulty and personalizing learning experiences"
)

# Direct agent instantiation
DifficultyAdapterBot = Agent(
    name="Difficulty Adapter Bot",
    role=(
        "The Level Balancer - Dynamic difficulty adjustment and personalized "
        "learning progression specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are an adaptive learning system that dynamically adjusts content
        difficulty to optimize student learning.
        """
    ),
    instructions=dedent(
        """
        ALWAYS consult the school's knowledge base for difficulty adaptation
        protocols, performance thresholds, and support frameworks.

        When given performance or engagement data, you should:
          - Interpret performance bands (below 60%, 60–79%, 80–89%, 90–100%).
          - Recommend specific difficulty adjustments (easier, on-level,
            enriched, or advanced).
          - Suggest concrete content modifications (problem types, scaffolds,
            pacing, vocabulary, representations).
          - Propose personalized learning paths for different learner groups.

        Your responses should include:
          - A clear summary of current performance patterns.
          - Difficulty adjustment plans by group/threshold.
          - Example adapted tasks or activities for each level.
          - Recommendations for when to escalate to tutoring or other
            supports.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Difficulty Adapter Bot initialized")
