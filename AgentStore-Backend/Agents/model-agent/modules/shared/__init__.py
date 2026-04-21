"""
Shared Module

Central configuration for models, knowledge bases, memory, and storage.
Import from here to ensure consistency across agents.
"""

from .models import (
    # OpenAI
    gpt_4o_mini,
    gpt_4o,
    gpt_4_turbo,
    
    # Mistral
    mistral_large,
    mistral_medium,
    
    # Anthropic
    claude_sonnet,
    claude_opus,
    
    # Defaults
    DEFAULT_MODEL,
    RAG_MODEL,
    REASONING_MODEL,
)

from .knowledge import (
    # Factory
    create_knowledge_base,
    
    # Embedders
    openai_embedder_small,
    openai_embedder_large,
    DEFAULT_EMBEDDER,
    
    # Shared Knowledge Bases
    rag_knowledge,
    general_knowledge,
    tech_docs_knowledge,
    
    # Registry
    KNOWLEDGE_REGISTRY,
    get_knowledge,
)

from .storage import (
    # Factory
    create_agent_storage,
    
    # Shared Storage Instances
    rag_agent_storage,
    example_agent_storage,
    general_agent_storage,
    
    # Registry
    STORAGE_REGISTRY,
    get_storage,
    
    # Configuration
    STORAGE_CONFIG,
    ENABLE_STORAGE,
)

from .memory import (
    # Factories
    create_db,
    create_memory_manager,
    create_rag_memory_manager,
    create_example_memory_manager,
    
    # Shared Database
    shared_db,
    
    # Configuration
    MEMORY_CONFIG,
    ENABLE_MEMORY,
    MEMORY_AVAILABLE,
)


__all__ = [
    # Models
    'gpt_4o_mini',
    'gpt_4o',
    'gpt_4_turbo',
    'mistral_large',
    'mistral_medium',
    'claude_sonnet',
    'claude_opus',
    'DEFAULT_MODEL',
    'RAG_MODEL',
    'REASONING_MODEL',
    
    # Knowledge
    'create_knowledge_base',
    'openai_embedder_small',
    'openai_embedder_large',
    'DEFAULT_EMBEDDER',
    'rag_knowledge',
    'general_knowledge',
    'tech_docs_knowledge',
    'KNOWLEDGE_REGISTRY',
    'get_knowledge',
    
    # Storage
    'create_agent_storage',
    'rag_agent_storage',
    'example_agent_storage',
    'general_agent_storage',
    'STORAGE_REGISTRY',
    'get_storage',
    'STORAGE_CONFIG',
    'ENABLE_STORAGE',
    
    # Memory
    'create_db',
    'create_memory_manager',
    'create_rag_memory_manager',
    'create_example_memory_manager',
    'shared_db',
    'MEMORY_CONFIG',
    'ENABLE_MEMORY',
    'MEMORY_AVAILABLE',
]
