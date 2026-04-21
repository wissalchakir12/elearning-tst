"""
Shared utilities and configuration for education agent modules.
"""

from .models import (
    gpt_4o_mini,
    gpt_4o,
    gpt_4_turbo,
    mistral_large,
    mistral_medium,
    claude_sonnet,
    claude_opus,
    DEFAULT_MODEL,
    REASONING_MODEL,
)

__all__ = [
    # OpenAI Models
    'gpt_4o_mini',
    'gpt_4o',
    'gpt_4_turbo',
    
    # Mistral Models
    'mistral_large',
    'mistral_medium',
    
    # Anthropic Models
    'claude_sonnet',
    'claude_opus',
    
    # Defaults
    'DEFAULT_MODEL',
    'REASONING_MODEL',
]
