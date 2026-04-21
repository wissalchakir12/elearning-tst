"""
Shared Models Configuration - Compatibility Wrapper

This file now imports from the shared agentframework.utils.models module.
All agents should import from agentframework.utils.models instead.

DEPRECATED: This wrapper exists for backward compatibility.
Direct imports from agentframework.utils.models are preferred.
"""

import warnings

warnings.warn(
    "Importing from modules.shared.models is deprecated. "
    "Please import from agentframework.utils.models instead.",
    DeprecationWarning,
    stacklevel=2
)

# Import everything from the shared models module
from agentframework.utils.models import *

__all__ = [
    # OpenAI
    'gpt_4o_mini',
    'gpt_4o',
    'gpt_4_turbo',
    
    # Mistral
    'mistral_large',
    'mistral_medium',
    
    # Anthropic
    'claude_sonnet',
    'claude_opus',
    
    # Defaults
    'DEFAULT_MODEL',
    'RAG_MODEL',
    'REASONING_MODEL',
]
