"""
Finance Agent Service Entry Point

Simple single-instance architecture.
All users share the same agent instances.
"""

import os
import sys
import logging
from dotenv import load_dotenv

# Ensure current directory is in path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Import service and configuration
from services import BaseAgentService
from config import (
    AGENT_NAME,
    QUEUE_NAME_ENV,
    DEFAULT_QUEUE,
    MODULES,
    MODULE_REQUIREMENTS,
    MANAGER_BY_MODULE,
)

load_dotenv()
logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)


def main():
    """Initialize and start the agent service"""
    
    # Create service instance (single-instance mode)
    service = BaseAgentService(
        agent_name=AGENT_NAME,
        modules=MODULES,
        manager_registry=MANAGER_BY_MODULE,
        module_requirements=MODULE_REQUIREMENTS,
    )
    
    # Get RabbitMQ configuration
    rabbitmq_url = os.getenv('RABBITMQ_URL', 'amqp://admin:admin123@rabbitmq:5672')
    queue_name = os.getenv(QUEUE_NAME_ENV, DEFAULT_QUEUE)
    
    # Connect and start
    service.connect_rabbitmq(rabbitmq_url, queue_name)
    service.start()


if __name__ == '__main__':
    main()
