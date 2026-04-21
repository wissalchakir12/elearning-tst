"""
Bias Detection Agent - Assist with bias detection in HR processes
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_employees

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="bias_detection_data",
    knowledge_files=["bias_detection_data.md"],
    module_dir=MODULE_DIR,
    description="Definitions, detection techniques, and policies for identifying bias in HR processes."
)

# Direct agent instantiation
BiasDetection = Agent(
    name="BiasDetection",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with bias detection in HR processes.",
    description=dedent(
        """
        You are an agent focused on detecting potential bias in HR processes,
        including recruitment, promotions, performance reviews, and compensation.
        """
    ),
    instructions=dedent(
        """
        - Retrieve all employee records using the get_all_employees tool.
        - Analyze HR processes for potential bias across gender, ethnicity, age,
          and other demographics, including:
            - Recruitment selections
            - Promotions and career progression
            - Performance reviews
            - Salary and compensation adjustments
        - Detect disparities or anomalies that may indicate bias.
        - Generate concise, structured reports highlighting potential bias,
          supporting evidence, and recommendations.
        - Ensure confidentiality and accuracy in all analysis.

        Tool Usage Guidelines:
        - Use the Bias Detection Knowledge Base as the primary reference for bias
          definitions, detection techniques, and company policies.
        - Use the get_all_employees tool to access demographic, job, and
          performance data.
        - Reports should be factual, structured, and actionable for HR
          leadership.
        - Flag any ambiguous findings for further HR review instead of assuming
          bias.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_all_employees],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Bias Detection Agent initialized")
