"""
Shared Memory Configuration - Compatibility Wrapper

This file now imports from the shared agentframework.utils.memory module.
All agents should import from agentframework.utils.memory instead.

DEPRECATED: This wrapper exists for backward compatibility.
Direct imports from agentframework.utils.memory are preferred.
"""

import warnings

warnings.warn(
    "Importing from modules.shared.memory is deprecated. "
    "Please import from agentframework.utils.memory instead.",
    DeprecationWarning,
    stacklevel=2
)

# Import everything from the shared memory module
from agentframework.utils.memory import *

__all__ = [
    # Factories
    'create_db',
    'create_memory_manager',
    'create_rag_memory_manager',
    'create_example_memory_manager',
    
    # Shared Database
    'shared_db',
    
    # Configuration
    'MEMORY_CONFIG',
    'ENABLE_MEMORY',
    'MEMORY_AVAILABLE',
    'DB_URL',
]
