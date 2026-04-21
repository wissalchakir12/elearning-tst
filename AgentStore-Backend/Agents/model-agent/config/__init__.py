"""
Configuration Module

Agent configuration and module registry.
"""

from .agent_config import (
    AGENT_NAME,
    AGENT_TYPE,
    QUEUE_NAME_ENV,
    DEFAULT_QUEUE,
    MODULES,
    MODULE_REQUIREMENTS,
)

from .managers_registry import MANAGER_BY_MODULE

__all__ = [
    'AGENT_NAME',
    'AGENT_TYPE',
    'QUEUE_NAME_ENV',
    'DEFAULT_QUEUE',
    'MODULES',
    'MODULE_REQUIREMENTS',
    'MANAGER_BY_MODULE',
]
