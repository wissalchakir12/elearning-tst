"""
Shared Storage Configuration - Compatibility Wrapper

This file now imports from the shared agentframework.utils.storage module.
All agents should import from agentframework.utils.storage instead.

DEPRECATED: This wrapper exists for backward compatibility.
Direct imports from agentframework.utils.storage are preferred.
"""

import warnings

warnings.warn(
    "Importing from modules.shared.storage is deprecated. "
    "Please import from agentframework.utils.storage instead.",
    DeprecationWarning,
    stacklevel=2
)

# Import everything from the shared storage module
from agentframework.utils.storage import *

__all__ = [
    # Factory
    'create_agent_storage',
    
    # Shared Storage Instances
    'rag_agent_storage',
    'example_agent_storage',
    'general_agent_storage',
    
    # Registry
    'STORAGE_REGISTRY',
    'get_storage',
    
    # Configuration
    'STORAGE_CONFIG',
    'ENABLE_STORAGE',
    'STORAGE_AVAILABLE',
    'DB_URL',
]
