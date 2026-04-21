#!/usr/bin/env python3
"""
HR Agent Microservice
Handles recruitment, employee management, and HR operations.
"""

import sys
sys.path.insert(0, '/app/shared')

import os
import logging
from dotenv import load_dotenv

# Import shared framework
from agentframework import BaseAgentService

# Import configuration
from config.agent_config import MODULES, MANAGER_REGISTRY, MODULE_REQUIREMENTS

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()


def main():
    """Main entry point for HR Agent Service"""
    try:
        # Initialize service
        service = BaseAgentService(
            agent_name="HR Agent",
            modules=MODULES,
            manager_registry=MANAGER_REGISTRY,
            module_requirements=MODULE_REQUIREMENTS
        )
        
        # Get RabbitMQ configuration
        rabbitmq_url = os.getenv('RABBITMQ_URL', 'amqp://admin:admin123@rabbitmq:5672')
        queue_name = os.getenv('RABBITMQ_HR_QUEUE', 'hr_agent_queue')
        
        # Connect to RabbitMQ
        service.connect_rabbitmq(rabbitmq_url, queue_name)
        
        # Start consuming messages
        service.start()
        
    except KeyboardInterrupt:
        logger.info("HR Agent Service stopped by user")
    except Exception as e:
        logger.error(f"HR Agent Service failed: {e}", exc_info=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
