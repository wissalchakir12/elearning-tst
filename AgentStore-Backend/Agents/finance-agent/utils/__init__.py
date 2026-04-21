"""
Utils - Compatibility Layer

This module provides backward-compatible imports from the shared agentframework package.
Agents can import from either 'utils' or directly from 'agentframework'.
"""

import sys
sys.path.insert(0, '/app/shared')

from agentframework import FileHandler, APIKeyManager, AgentRouter
from agentframework.builders import MessageBuilder

__all__ = [
    'FileHandler',
    'APIKeyManager',
    'AgentRouter',
    'MessageBuilder',
]
