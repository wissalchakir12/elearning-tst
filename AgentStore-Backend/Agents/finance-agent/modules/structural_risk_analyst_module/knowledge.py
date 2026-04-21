"""
Structural Risk Analyst Module - Knowledge Base Configuration

Shared knowledge base for all structural risk analyst agents and teams.
"""

import os
import logging
from agno.vectordb.pgvector import SearchType
from agentframework.utils import create_knowledge_base

logger = logging.getLogger(__name__)


# ==============================================================================
# Structural Risk Analyst Knowledge Base
# ==============================================================================

# Main knowledge base for structural risk analyst
structural_risk_knowledge = create_knowledge_base(
    table_name="finance_structural_risk_main_kb",
    search_type=SearchType.hybrid,
)

# Load structural risk knowledge content if knowledge base is available
if structural_risk_knowledge:
    try:
        from agno.knowledge.reader.markdown_reader import MarkdownReader
        
        # Path to knowledge file
        module_dir = os.path.dirname(__file__)
        knowledge_path = os.path.join(module_dir, 'Knowledge', 'Structural_Risk_Analyst_Knowledge.md')
        
        if os.path.exists(knowledge_path):
            structural_risk_knowledge.add_content(
                path=knowledge_path,
                reader=MarkdownReader(),
            )
            logger.info(f"✓ Loaded Structural_Risk_Analyst_Knowledge.md")
        else:
            logger.warning(f"Knowledge file not found: {knowledge_path}")
                
    except Exception as e:
        logger.warning(f"Failed to load Structural Risk Analyst Knowledge: {e}")


__all__ = ['structural_risk_knowledge']
