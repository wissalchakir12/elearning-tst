"""
Finance Agent Configuration

Central configuration for the finance agent service.
"""

from .agent_config import (
    AGENT_TYPE,
    AGENT_NAME,
    QUEUE_NAME_ENV,
    DEFAULT_QUEUE,
    MODULES,
    MODULE_REQUIREMENTS,
    get_module_hooks,
)

from .managers_registry import MANAGER_BY_MODULE


__all__ = [
    'AGENT_TYPE',
    'AGENT_NAME',
    'QUEUE_NAME_ENV',
    'DEFAULT_QUEUE',
    'MODULES',
    'MODULE_REQUIREMENTS',
    'get_module_hooks',
    'MANAGER_BY_MODULE',
]
