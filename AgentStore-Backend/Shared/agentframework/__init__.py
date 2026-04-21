"""
Agent Framework - Shared Library for TalentPerformers Agent Microservices

This package provides common functionality for all agent microservices:
- BaseAgentService: Core service implementation
- FileHandler: S3 and local file handling
- MessageBuilder: Message construction
- APIKeyManager: API key management
- AgentRouter: Request routing
- Knowledge Utilities: create_knowledge, create_knowledge_base, embedder helpers
- Tool Helpers: get_exa_tools, get_csv_tools, get_yfinance_tools, get_duckduckgo_tools

Version: 1.4.0
"""

__version__ = "1.4.0"

from .services import BaseAgentService
from .utils import (
    FileHandler,
    APIKeyManager,
    AgentRouter,
    get_db_url,
    get_default_embedder,
    get_openai_embedder,
    get_sentence_transformer_embedder,
    create_knowledge,
    create_knowledge_base,
    get_exa_tools,
    get_csv_tools,
    get_yfinance_tools,
    get_duckduckgo_tools,
)
from .builders import MessageBuilder

__all__ = [
    'BaseAgentService',
    'FileHandler',
    'APIKeyManager',
    'AgentRouter',
    'MessageBuilder',
    'get_db_url',
    'get_default_embedder',
    'get_openai_embedder',
    'get_sentence_transformer_embedder',
    'create_knowledge',
    'create_knowledge_base',
    'get_exa_tools',
    'get_csv_tools',
    'get_yfinance_tools',
    'get_duckduckgo_tools',
]
