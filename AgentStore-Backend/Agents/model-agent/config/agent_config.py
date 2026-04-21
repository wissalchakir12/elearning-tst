"""
Agent-Specific Configuration

Configure your agent service behavior here.
This file is unique to each agent microservice.

IMPORTANT: The base service handles these features GENERICALLY for all modules:
- Knowledge file loading and AUTOMATIC ingestion into vector DB
- Data file loading and inclusion in messages
- Additional instructions from frontend
- Message construction and context
- Each agent has its own knowledge base (if instantiated with AgentWithKnowledge)

Knowledge ingestion is AUTOMATIC when files are provided - no hooks needed!
"""

# Agent service metadata
AGENT_TYPE = "model"
AGENT_NAME = "Model Agent"
QUEUE_NAME_ENV = "RABBITMQ_QUEUE"
DEFAULT_QUEUE = "model_agent_queue"

# Module definitions - add your modules here
MODULES = [
    #{"key": "example", "name": "Example Module"},
   # {"key": "rag", "name": "Agentic RAG Module"},
   # {"key": "learning", "name": "Learning Machine Agent"},
    # Add more modules as you create them:
    # {"key": "your-module", "name": "Your Module Name"},
]

# Module-specific requirements
# Define any special requirements for specific modules
MODULE_REQUIREMENTS = {
    # Note: Knowledge base features require OpenAI API key for embeddings
    # This is checked automatically when agents are instantiated
    # No need to specify here unless you want a custom error message
    
    # Example custom requirement:
    # "your-module": {
    #     "required_api_keys": ["mistral"],
    #     "error_message": "Your module requires Mistral API key.",
    # },
}

# Custom module hooks (OPTIONAL - rarely needed)
# Knowledge ingestion is now AUTOMATIC for all agents with knowledge bases
# Only add hooks for truly custom behavior beyond standard ingestion
def get_module_hooks():
    """
    Return module-specific hooks for custom behavior.
    
    NOTE: Knowledge ingestion is now automatic! You don't need hooks for that.
    Only add hooks for special preprocessing or external integrations.
    
    Returns:
        dict: Module key -> hook functions
    """
    hooks = {}
    
    # Example: Custom preprocessing hook
    # def custom_preprocess(data: dict, logger):
    #     # Custom preprocessing logic
    #     return processed_data
    # 
    # hooks["your-module"] = {
    #     "preprocess_input": custom_preprocess
    # }
    
    return hooks


# Export all configuration
__all__ = [
    'AGENT_TYPE',
    'AGENT_NAME',
    'QUEUE_NAME_ENV',
    'DEFAULT_QUEUE',
    'MODULES',
    'MODULE_REQUIREMENTS',
    'get_module_hooks',
]
