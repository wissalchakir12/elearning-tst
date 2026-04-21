"""
Accountant Module - Module-Specific Constants

Re-exports shared tools from agentframework for convenience.
"""

import os

# Module-specific constants
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

# Re-export shared tools from framework
from agentframework.utils import (
    get_exa_tools,
    get_csv_tools,
    get_yfinance_tools,
    get_duckduckgo_tools,
)

__all__ = [
    'DOCUMENTS_DIR',
    'get_exa_tools',
    'get_csv_tools',
    'get_yfinance_tools',
    'get_duckduckgo_tools',
]
