"""
Module Registry

Registers all available agent modules.
Maps module keys to their shared agent instances.
"""

import sys
import os
import logging

# Ensure app directory is in path
app_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if app_dir not in sys.path:
    sys.path.insert(0, app_dir)

logger = logging.getLogger(__name__)

# Import available agents
try:
    from modules.example_module.teams.example_team_with_knowledge import example_agent
    example_available = True
    logger.info("✓ Registered Example Module")
except ImportError as e:
    logger.warning(f"Example Module not available: {e}")
    example_available = False

try:
    from modules.rag_module.teams.rag_team_refactored import rag_agent
    rag_available = True
    logger.info("✓ Registered RAG Module with shared knowledge base")
except ImportError as e:
    logger.warning(f"RAG Module not available: {e}")
    rag_available = False

try:
    from modules.learning_module.teams.learning_team import learning_agent
    learning_available = True
    logger.info("✓ Registered Learning Module")
except ImportError as e:
    logger.warning(f"Learning Module not available: {e}")
    learning_available = False


# Registry of module key -> shared agent instance
MANAGER_BY_MODULE = {}

if example_available:
    MANAGER_BY_MODULE['example'] = example_agent

if rag_available:
    MANAGER_BY_MODULE['rag'] = rag_agent

if learning_available:
    MANAGER_BY_MODULE['learning'] = learning_agent

# Log final module count
logger.info(f"Model Agent - Loaded {len(MANAGER_BY_MODULE)} modules: {list(MANAGER_BY_MODULE.keys())}")
