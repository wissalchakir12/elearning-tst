"""
Services - Compatibility Layer

This module provides backward-compatible imports from the shared agentframework package.
Agents can import from either 'services' or directly from 'agentframework'.
"""

import sys
sys.path.insert(0, '/app/shared')

from agentframework import BaseAgentService

__all__ = ['BaseAgentService']
