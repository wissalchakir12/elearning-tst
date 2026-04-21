"""
Shared Tool Helpers for Agent Framework

Common tool initialization functions used across all agent services.
"""

import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)


def get_exa_tools():
    """
    Get ExaTools if EXA_API_KEY is set, otherwise fall back to DuckDuckGoTools.

    ExaTools provides advanced web search capabilities for agents.
    Requires EXA_API_KEY environment variable. When the key is absent, a
    DuckDuckGoTools instance is returned so agents always have a web-search
    capability available.

    Returns:
        ExaTools instance if EXA_API_KEY is set, DuckDuckGoTools otherwise.

    Example:
        ```python
        from agentframework.utils import get_exa_tools

        tools = [FileTools(), ReasoningTools()]
        tools.append(get_exa_tools())  # always returns a search tool
        ```
    """
    api_key = os.getenv("EXA_API_KEY")
    if api_key:
        try:
            from agno.tools.exa import ExaTools
            return ExaTools(api_key=api_key)
        except ImportError:
            logger.debug("ExaTools not available (agno.tools.exa not installed), falling back to DuckDuckGoTools")

    logger.debug("EXA_API_KEY not set — using DuckDuckGoTools as web-search fallback")
    try:
        from agno.tools.duckduckgo import DuckDuckGoTools
        return DuckDuckGoTools()
    except ImportError:
        logger.warning("DuckDuckGoTools not available either (agno.tools.duckduckgo not installed)")
        return None


def get_csv_tools(csv_path: str):
    """
    Get CsvTools with specified CSV file if it exists.
    
    Args:
        csv_path: Full path to the CSV file or list of paths
        
    Returns:
        CsvTools instance if file exists, None otherwise
        
    Example:
        ```python
        from agentframework.utils import get_csv_tools
        
        csv_tool = get_csv_tools("/app/documents/data.csv")
        if csv_tool:
            tools.append(csv_tool)
        ```
    """
    try:
        from agno.tools.csv_toolkit import CsvTools
        if os.path.exists(csv_path):
            return CsvTools(csvs=[csv_path])
        else:
            logger.warning(f"CSV file not found: {csv_path}")
            return None
    except ImportError:
        logger.debug("CsvTools not available (agno.tools.csv_toolkit not installed)")
        return None


def get_yfinance_tools():
    """
    Get YFinanceTools for financial market data.
    
    Returns:
        YFinanceTools instance if available, None otherwise
        
    Example:
        ```python
        from agentframework.utils import get_yfinance_tools
        
        yf_tool = get_yfinance_tools()
        if yf_tool:
            tools.append(yf_tool)
        ```
    """
    try:
        from agno.tools.yfinance import YFinanceTools
        return YFinanceTools()
    except ImportError:
        logger.debug("YFinanceTools not available (agno.tools.yfinance not installed)")
        return None


def get_duckduckgo_tools():
    """
    Get DuckDuckGoTools for web search.
    
    Returns:
        DuckDuckGoTools instance if available, None otherwise
    """
    try:
        from agno.tools.duckduckgo import DuckDuckGoTools
        return DuckDuckGoTools()
    except ImportError:
        logger.debug("DuckDuckGoTools not available")
        return None


__all__ = [
    'get_exa_tools',
    'get_csv_tools',
    'get_yfinance_tools',
    'get_duckduckgo_tools',
]
