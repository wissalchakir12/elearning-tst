"""
Healthcare Agent Configuration
"""

import logging
from agno.agent import Agent
from agno.models.openai import OpenAIChat

logger = logging.getLogger(__name__)

MODULES = []

MANAGER_REGISTRY = {}

MODULE_REQUIREMENTS = {}
