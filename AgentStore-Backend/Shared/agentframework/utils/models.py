"""
Shared Models Configuration

Central configuration for AI models used across all agent services.
Import models from here to ensure consistency.
"""

import os
from agno.models.openai import OpenAIChat

# Optional imports for Mistral and Anthropic
try:
    from agno.models.mistral import MistralChat
    MISTRAL_AVAILABLE = True
except ImportError:
    MISTRAL_AVAILABLE = False

try:
    from agno.models.anthropic import AnthropicChat
    ANTHROPIC_AVAILABLE = True
except ImportError:
    ANTHROPIC_AVAILABLE = False


# ==============================================================================
# OpenAI Models
# ==============================================================================

# GPT-4o Mini - Fast and efficient
gpt_4o_mini = OpenAIChat(
    id="gpt-4o-mini",
    api_key=os.getenv('OPENAI_API_KEY'),
)

# GPT-4o - More capable
gpt_4o = OpenAIChat(
    id="gpt-4o",
    api_key=os.getenv('OPENAI_API_KEY'),
)

# GPT-4 Turbo
gpt_4_turbo = OpenAIChat(
    id="gpt-4-turbo",
    api_key=os.getenv('OPENAI_API_KEY'),
)


# ==============================================================================
# Mistral Models (Optional)
# ==============================================================================

if MISTRAL_AVAILABLE:
    # Mistral Large - Most capable
    mistral_large = MistralChat(
        id="mistral-large-latest",
        api_key=os.getenv('MISTRAL_API_KEY'),
    )
    
    # Mistral Medium
    mistral_medium = MistralChat(
        id="mistral-medium-latest",
        api_key=os.getenv('MISTRAL_API_KEY'),
    )
else:
    mistral_large = None
    mistral_medium = None


# ==============================================================================
# Anthropic Models (Optional)
# ==============================================================================

if ANTHROPIC_AVAILABLE:
    # Claude 3.5 Sonnet
    claude_sonnet = AnthropicChat(
        id="claude-3-5-sonnet-20241022",
        api_key=os.getenv('ANTHROPIC_API_KEY'),
    )
    
    # Claude 3 Opus
    claude_opus = AnthropicChat(
        id="claude-3-opus-20240229",
        api_key=os.getenv('ANTHROPIC_API_KEY'),
    )
else:
    claude_sonnet = None
    claude_opus = None


# ==============================================================================
# Default Models by Purpose
# ==============================================================================

# Default for general agents
DEFAULT_MODEL = gpt_4o_mini

# Default for RAG agents
RAG_MODEL = gpt_4o_mini

# Default for complex reasoning
REASONING_MODEL = gpt_4o


# ==============================================================================
# Exports
# ==============================================================================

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
