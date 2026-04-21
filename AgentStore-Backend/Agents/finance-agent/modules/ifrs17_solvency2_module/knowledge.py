"""
IFRS17 and Solvency2 Module - Knowledge Base Configuration

Shared knowledge base for all IFRS17 and Solvency2 agents.
"""

import os
import logging
from agno.vectordb.pgvector import SearchType
from agentframework.utils import create_knowledge_base

logger = logging.getLogger(__name__)


# ==============================================================================
# IFRS17 and Solvency2 Knowledge Base
# ==============================================================================

# Main knowledge base
ifrs17_solvency2_knowledge = create_knowledge_base(
    table_name="finance_ifrs17_solvency2_main_kb",
    search_type=SearchType.hybrid,
)

# Load knowledge content if knowledge base is available
if ifrs17_solvency2_knowledge:
    try:
        from agno.knowledge.reader.markdown_reader import MarkdownReader
        
        # Path to knowledge file
        module_dir = os.path.dirname(__file__)
        knowledge_path = os.path.join(module_dir, 'Knowledge', 'IFRS17_SII_Knowledge.md')
        
        if os.path.exists(knowledge_path):
            ifrs17_solvency2_knowledge.add_content(
                path=knowledge_path,
                reader=MarkdownReader(),
            )
            logger.info(f"✓ Loaded IFRS17_SII_Knowledge.md")
        else:
            logger.warning(f"Knowledge file not found: {knowledge_path}")
                
    except Exception as e:
        logger.warning(f"Failed to load IFRS17 Solvency2 Knowledge: {e}")


__all__ = ['ifrs17_solvency2_knowledge']
