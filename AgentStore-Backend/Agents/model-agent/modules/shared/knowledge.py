"""
Shared Knowledge Bases Configuration

Central configuration for knowledge bases used across agents.
Import knowledge instances from here to ensure consistency and sharing.
"""

import os
import logging
from typing import Optional, Any
from agno.knowledge.knowledge import Knowledge
from agno.vectordb.pgvector import PgVector, SearchType

logger = logging.getLogger(__name__)


# ==============================================================================
# Database Configuration
# ==============================================================================

# PostgreSQL connection URL
DB_URL = os.getenv('PGVECTOR_DB_URL') or os.getenv('DB_URL', 'postgresql+psycopg2://ai:ai@postgres_model:5432/model_agent')

# Ensure psycopg2 driver
if 'postgresql+psycopg://' in DB_URL:
    DB_URL = DB_URL.replace('postgresql+psycopg://', 'postgresql+psycopg2://')


# ==============================================================================
# Embedders Configuration
# ==============================================================================

# Choose embedder type via environment variable
# Options: "openai" (requires OPENAI_API_KEY) or "sentence-transformer" (free, local)
EMBEDDER_TYPE = os.getenv('EMBEDDER_TYPE', 'sentence-transformer').lower()

DEFAULT_EMBEDDER = None
openai_embedder_small = None
openai_embedder_large = None
sentence_transformer_embedder = None

if EMBEDDER_TYPE == 'openai':
    try:
        from agno.knowledge.embedder.openai import OpenAIEmbedder
        
        openai_api_key = os.getenv('OPENAI_API_KEY')
        if openai_api_key:
            # OpenAI Text Embedding (Small) - Fast and efficient
            openai_embedder_small = OpenAIEmbedder(
                id="text-embedding-3-small",
                api_key=openai_api_key,
            )
            
            # OpenAI Text Embedding (Large) - More accurate
            openai_embedder_large = OpenAIEmbedder(
                id="text-embedding-3-large",
                api_key=openai_api_key,
            )
            
            DEFAULT_EMBEDDER = openai_embedder_small
            logger.info("✓ Using OpenAI embedder (text-embedding-3-small)")
        else:
            logger.warning("EMBEDDER_TYPE=openai but OPENAI_API_KEY not set, falling back to sentence-transformer")
            EMBEDDER_TYPE = 'sentence-transformer'
    except ImportError as e:
        logger.warning(f"Failed to import OpenAI embedder: {e}, falling back to sentence-transformer")
        EMBEDDER_TYPE = 'sentence-transformer'

if EMBEDDER_TYPE == 'sentence-transformer' or DEFAULT_EMBEDDER is None:
    try:
        from agno.knowledge.embedder.sentence_transformer import SentenceTransformerEmbedder
        
        # Sentence Transformer - Free, local, no API key required
        sentence_transformer_embedder = SentenceTransformerEmbedder(
            id="sentence-transformers/all-MiniLM-L6-v2"
        )
        
        DEFAULT_EMBEDDER = sentence_transformer_embedder
        logger.info("✓ Using SentenceTransformer embedder (all-MiniLM-L6-v2) - Free, local")
    except ImportError as e:
        logger.error(f"Failed to import SentenceTransformer embedder: {e}")
        logger.error("Please install: pip install sentence-transformers")
    except Exception as e:
        logger.error(f"Failed to initialize SentenceTransformer embedder: {e}")


# ==============================================================================
# Knowledge Base Factory
# ==============================================================================

def create_knowledge_base(
    table_name: str,
    db_url: Optional[str] = None,
    embedder: Optional[Any] = None,
    search_type: SearchType = SearchType.hybrid
) -> Optional[Knowledge]:
    """
    Create a knowledge base instance.
    
    Args:
        table_name: Name of the database table
        db_url: PostgreSQL connection string (uses default if None)
        embedder: Embedder instance (uses default if None)
        search_type: Search type (hybrid, vector, or fulltext)
        
    Returns:
        Knowledge instance or None if DB unavailable
    """
    try:
        knowledge = Knowledge(
            vector_db=PgVector(
                table_name=table_name,
                db_url=db_url or DB_URL,
                search_type=search_type,
                embedder=embedder or DEFAULT_EMBEDDER,
            ),
        )
        logger.info(f"✓ Knowledge base '{table_name}' initialized")
        return knowledge
        
    except Exception as e:
        logger.warning(f"Knowledge base '{table_name}' unavailable: {e}")
        return None


# ==============================================================================
# Shared Knowledge Bases
# ==============================================================================

# RAG Module - Shared knowledge base
rag_knowledge = create_knowledge_base(
    table_name="rag_shared_knowledge",
    search_type=SearchType.hybrid,
)

# General Knowledge - Can be shared across modules
general_knowledge = create_knowledge_base(
    table_name="general_shared_knowledge",
    search_type=SearchType.hybrid,
)

# Technical Documentation Knowledge
tech_docs_knowledge = create_knowledge_base(
    table_name="tech_docs_knowledge",
    search_type=SearchType.vector,
)


# ==============================================================================
# Knowledge Base Registry
# ==============================================================================

# Registry of available knowledge bases
KNOWLEDGE_REGISTRY = {
    'rag': rag_knowledge,
    'general': general_knowledge,
    'tech_docs': tech_docs_knowledge,
}


def get_knowledge(name: str) -> Optional[Knowledge]:
    """
    Get a knowledge base by name.
    
    Args:
        name: Knowledge base name (e.g., 'rag', 'general', 'tech_docs')
        
    Returns:
        Knowledge instance or None
    """
    return KNOWLEDGE_REGISTRY.get(name)


# ==============================================================================
# Exports
# ==============================================================================

__all__ = [
    # Factory
    'create_knowledge_base',
    
    # Embedders
    'openai_embedder_small',
    'openai_embedder_large',
    'sentence_transformer_embedder',
    'DEFAULT_EMBEDDER',
    
    # Shared Knowledge Bases
    'rag_knowledge',
    'general_knowledge',
    'tech_docs_knowledge',
    
    # Registry
    'KNOWLEDGE_REGISTRY',
    'get_knowledge',
    
    # Constants
    'DB_URL',
]
