"""
ESG Module - Knowledge Base Configuration

ESG-specific knowledge base for Environmental, Social & Governance operations.
"""

import os
import logging
from agno.vectordb.pgvector import SearchType
from agentframework.utils import create_knowledge_base

logger = logging.getLogger(__name__)


# ==============================================================================
# ESG Knowledge Base
# ==============================================================================

# ESG Knowledge - Environmental, Social & Governance
esg_knowledge = create_knowledge_base(
    table_name="finance_esg_main_kb",  # Consistent naming: finance_{module}_{purpose}_kb
    search_type=SearchType.hybrid,
)

# Load ESG knowledge content if knowledge base is available
if esg_knowledge:
    try:
        from agno.knowledge.reader.markdown_reader import MarkdownReader
        
        # Path to ESG Knowledge file
        esg_knowledge_path = os.path.join(
            os.path.dirname(__file__),
            'Knowledge',
            'ESG_Knowledge.md'
        )
        
        if os.path.exists(esg_knowledge_path):
            esg_knowledge.add_content(
                path=esg_knowledge_path,
                reader=MarkdownReader(),
            )
            logger.info(f"✓ Loaded ESG Knowledge from {esg_knowledge_path}")
        else:
            logger.warning(f"ESG Knowledge file not found at {esg_knowledge_path}")
    except Exception as e:
        logger.warning(f"Failed to load ESG Knowledge: {e}")


__all__ = ['esg_knowledge']
