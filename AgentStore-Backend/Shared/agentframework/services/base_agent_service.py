"""
Base Agent Service (Simplified - Single Instance)

Clean, simple implementation without multi-tenant isolation.
All users share the same agent instances.
"""

import os
import json
import pika
import logging
import datetime
import threading
from typing import Optional, Dict, Any

# Import utilities from agentframework package
from ..utils.agent_router import AgentRouter
from ..utils.file_handler import FileHandler
from ..utils.api_key_manager import APIKeyManager
from ..builders.message_builder import MessageBuilder

logger = logging.getLogger(__name__)


class BaseAgentService:
    """
    Generic agent service for all agent microservices.
    
    Simple single-instance architecture:
    - All users share the same agent instances
    - No user isolation
    - No per-user knowledge bases
    - Simpler, faster, easier to understand
    """
    
    def __init__(
        self,
        agent_name: str,
        modules: list,
        manager_registry: dict,
        module_requirements: dict = None,
    ):
        self.agent_name = agent_name
        self.modules = modules
        self.manager_registry = manager_registry
        self.module_requirements = module_requirements or {}
        self.connection = None
        self.channel = None
        
        # Conversation history storage (in-memory for now)
        # Format: {session_id: [{"role": "user", "content": "..."}, ...]}
        self.conversation_history = {}
        
        # Register all handlers
        self._register_handlers()
        logger.info("✓ Single-instance mode (all users share agents)")
    
    def _register_handlers(self):
        """Register handlers for all modules"""
        for module_key, manager in self.manager_registry.items():
            handler = AgentRouter.create_handler(manager)
            agent_instance = manager if hasattr(manager, 'has_knowledge') else None
            AgentRouter.register(module_key, handler, agent_instance)
            logger.info(f"✓ Registered module: {module_key}")
    
    def connect_rabbitmq(self, rabbitmq_url: str, queue_name: str):
        """Establish RabbitMQ connection"""
        logger.info("=" * 60)
        logger.info(f"{self.agent_name} Service Starting")
        logger.info("=" * 60)
        logger.info(f"RabbitMQ URL: {rabbitmq_url}")
        logger.info(f"Queue Name: {queue_name}")
        logger.info(f"Loaded modules: {list(self.manager_registry.keys())}")
        logger.info("=" * 60)
        
        self.rabbitmq_url = rabbitmq_url
        self.connection = pika.BlockingConnection(pika.URLParameters(rabbitmq_url))
        self.channel = self.connection.channel()
        self.channel.queue_declare(queue=queue_name, durable=False)
        
        logger.info(f"Connected to RabbitMQ, listening on queue: {queue_name}")
        logger.info(f"✓ {self.agent_name} Service is ready!")
        
        self.channel.basic_qos(prefetch_count=1)
        self.channel.basic_consume(
            queue=queue_name,
            on_message_callback=self._on_message
        )
    
    def start(self):
        """Start consuming messages"""
        logger.info('Waiting for messages. To exit press CTRL+C')
        try:
            self.channel.start_consuming()
        except KeyboardInterrupt:
            logger.info('Interrupted')
            self.channel.stop_consuming()
        finally:
            if self.connection:
                self.connection.close()
    
    def _on_message(self, ch, method, properties, body):
        """Handle incoming RabbitMQ messages.

        Fast messages (agent.list, module.list, ping) are handled inline so
        they are never blocked by a long-running chat request.

        Chat messages are acked immediately and processed in a background
        thread with its own pika connection for the reply, so the main
        consumer loop stays free to handle list/ping at any time.
        """
        try:
            data = json.loads(body)
            pattern = data.get('pattern', '')
            logger.info(f"Received message: {pattern}")

            # Discard stale chat messages (older than 10 minutes) —
            # covers requeued unacknowledged messages after container restarts.
            if pattern == 'agent.chat':
                published_at = data.get('data', {}).get('publishedAt')
                if published_at:
                    try:
                        published_dt = datetime.datetime.fromisoformat(published_at.replace('Z', '+00:00'))
                        age_seconds = (datetime.datetime.now(datetime.timezone.utc) - published_dt).total_seconds()
                        if age_seconds > 600:  # 10 minutes
                            logger.warning(f"Discarding stale chat message (age: {age_seconds:.0f}s)")
                            ch.basic_ack(delivery_tag=method.delivery_tag)
                            return
                    except (ValueError, TypeError):
                        pass

            # Fast handlers — run inline (never block the consumer loop)
            fast_handlers = {
                'agent.list': self.handle_list_agents,
                'module.list': self.handle_list_modules,
                'ping': self.handle_ping,
            }

            if pattern in fast_handlers:
                response = fast_handlers[pattern](data.get('data', {}))
                ch.basic_publish(
                    exchange='',
                    routing_key=properties.reply_to,
                    properties=pika.BasicProperties(correlation_id=properties.correlation_id),
                    body=json.dumps(response)
                )
                ch.basic_ack(delivery_tag=method.delivery_tag)
                return

            if pattern == 'agent.chat':
                # Ack immediately so the queue is free for list/ping requests,
                # then process the chat in a background thread with its own connection.
                reply_to = properties.reply_to
                correlation_id = properties.correlation_id
                payload = data.get('data', {})
                ch.basic_ack(delivery_tag=method.delivery_tag)

                def _process_chat():
                    try:
                        response = self.handle_chat(payload)
                    except Exception as exc:
                        logger.error(f"Chat handler error: {exc}", exc_info=True)
                        response = {'success': False, 'error': str(exc)}
                    try:
                        conn = pika.BlockingConnection(pika.URLParameters(self.rabbitmq_url))
                        reply_ch = conn.channel()
                        reply_ch.basic_publish(
                            exchange='',
                            routing_key=reply_to,
                            properties=pika.BasicProperties(correlation_id=correlation_id),
                            body=json.dumps(response)
                        )
                        conn.close()
                    except Exception as pub_exc:
                        logger.error(f"Failed to publish chat reply: {pub_exc}", exc_info=True)

                threading.Thread(target=_process_chat, daemon=True).start()
                return

            # Unknown pattern
            response = {'success': False, 'error': f'Unknown pattern: {pattern}'}
            ch.basic_publish(
                exchange='',
                routing_key=properties.reply_to,
                properties=pika.BasicProperties(correlation_id=properties.correlation_id),
                body=json.dumps(response)
            )
            ch.basic_ack(delivery_tag=method.delivery_tag)

        except Exception as e:
            logger.error(f"Error handling message: {e}", exc_info=True)
            self._send_error_response(ch, method, properties, str(e))
    
    def _send_error_response(self, ch, method, properties, error_message: str):
        """Send error response"""
        error_response = {'success': False, 'error': error_message}
        ch.basic_publish(
            exchange='',
            routing_key=properties.reply_to,
            properties=pika.BasicProperties(
                correlation_id=properties.correlation_id
            ),
            body=json.dumps(error_response)
        )
        ch.basic_ack(delivery_tag=method.delivery_tag)
    
    def handle_list_modules(self, data: dict) -> dict:
        """List all modules"""
        modules = [
            {
                'id': m['key'],
                'name': m['name'],
                'agentCount': 1 if m['key'] in self.manager_registry else 0,
                'active': m['key'] in self.manager_registry
            }
            for m in self.modules
        ]
        return {'success': True, 'data': modules}
    
    def handle_list_agents(self, data: dict) -> dict:
        """List all agents, optionally filtered by module"""
        module_id = data.get('moduleId')
        agent_type = self.agent_name.lower().replace(' agent', '')
        
        agents = []
        for module in self.modules:
            if module_id and module['key'] != module_id:
                continue
            
            manager = self.manager_registry.get(module['key'])
            if manager:
                agents.extend(self._serialize_manager(manager, module, agent_type))
        
        return {'success': True, 'data': agents}
    
    def _serialize_manager(self, manager, module: dict, agent_type: str) -> list:
        """Serialize manager/team to agent list"""
        agents = []
        
        # Check if team with members
        if hasattr(manager, 'members') and manager.members:
            agents.append(self._serialize_team(manager, module, agent_type))
            agents.extend(self._serialize_team_members(manager, module, agent_type))
        else:
            agents.append(self._serialize_single_agent(manager, module, agent_type))
        
        return agents
    
    def _serialize_team(self, team, module: dict, agent_type: str) -> dict:
        """Serialize team coordinator"""
        import inspect

        member_ids = [
            f"{module['key']}-{member.name.lower().replace(' ', '-').replace('/', '-')}"
            for member in team.members
            if hasattr(member, 'name')
        ]

        # Extract and clean description
        description = getattr(team, 'description', f"Team coordinator for {module['name']}")
        if description and isinstance(description, str):
            description = description.strip()

        # Extract and clean instructions (handle both string and list)
        instructions = getattr(team, 'instructions', None)
        if instructions:
            if isinstance(instructions, list):
                instructions = '\n'.join(str(item) for item in instructions)
            elif isinstance(instructions, str):
                instructions = instructions.strip()

        # Serialize team-level tools (same logic as single agents / members)
        tools = []
        if hasattr(team, 'tools') and team.tools:
            for tool in team.tools:
                tool_class_name = tool.__class__.__name__
                tool_module = str(type(tool).__module__)
                is_tool_object = (
                    tool_class_name.endswith('Tools') or
                    tool_class_name in ['Tool', 'AgnoTool'] or
                    'agno.tools' in tool_module
                )
                if is_tool_object:
                    tool_name = getattr(tool, 'name', tool_class_name)
                    tool_desc = getattr(tool, '__doc__', None) or tool.__class__.__doc__ or f'{tool_class_name} from agno framework'
                    tool_code = None
                    tool_params = []
                    entrypoint = getattr(tool, 'entrypoint', None)
                    if entrypoint and callable(entrypoint):
                        try:
                            tool_code = inspect.getsource(entrypoint)
                        except (TypeError, OSError):
                            pass
                        try:
                            sig = inspect.signature(entrypoint)
                            tool_params = list(sig.parameters.keys())
                        except (ValueError, TypeError):
                            pass
                        if not tool_desc or 'from agno framework' in tool_desc:
                            tool_desc = entrypoint.__doc__ or tool_desc
                    tools.append({'name': tool_name, 'description': tool_desc, 'params': tool_params, 'code': tool_code})
                elif callable(tool) and hasattr(tool, '__name__'):
                    tool_info = {
                        'name': tool.__name__,
                        'description': tool.__doc__ if hasattr(tool, '__doc__') else 'No description',
                        'params': [],
                        'code': None,
                    }
                    try:
                        tool_info['code'] = inspect.getsource(tool)
                    except (TypeError, OSError):
                        pass
                    try:
                        sig = inspect.signature(tool)
                        tool_info['params'] = list(sig.parameters.keys())
                    except (ValueError, TypeError):
                        pass
                    tools.append(tool_info)

        # Extract team capabilities
        capabilities = self._extract_agent_capabilities(team)

        # Extract sample query
        sample_query = getattr(team, 'sample_query', None)

        return {
            'agentId': module['key'],
            'name': getattr(team, 'name', module['name']),
            'description': description,
            'module': module['name'],
            'moduleId': module['key'],
            'moduleName': module['name'],
            'instructions': instructions,
            'tools': tools,
            'agentType': agent_type,
            'type': 'team',
            'teamMembers': member_ids,
            'capabilities': capabilities,
            'sampleQuery': sample_query,
        }
    
    def _extract_agent_capabilities(self, agent) -> dict:
        """Extract agent capabilities and configuration metadata"""
        capabilities = {
            'hasMemory': False,
            'hasStorage': False,
            'hasKnowledge': False,
            'hasLearning': False,
            'hasTools': False,
            'memoryType': None,
            'storageType': None,
            'knowledgeType': None,
            'learningType': None,
            'modelInfo': None,
        }
        
        # Check for memory
        if hasattr(agent, 'memory_manager') and agent.memory_manager:
            capabilities['hasMemory'] = True
            capabilities['memoryType'] = 'MemoryManager (Agno)'
        elif hasattr(agent, 'memory') and agent.memory:
            capabilities['hasMemory'] = True
            capabilities['memoryType'] = 'AgentMemory'
        
        # Check for storage
        if hasattr(agent, 'db') and agent.db:
            capabilities['hasStorage'] = True
            db_type = type(agent.db).__name__
            capabilities['storageType'] = db_type
        elif hasattr(agent, 'storage') and agent.storage:
            capabilities['hasStorage'] = True
            capabilities['storageType'] = type(agent.storage).__name__
        
        # Check for knowledge base
        if hasattr(agent, 'knowledge') and agent.knowledge:
            capabilities['hasKnowledge'] = True
            knowledge_type = type(agent.knowledge).__name__
            vector_db = 'Unknown'
            if hasattr(agent.knowledge, 'vector_db'):
                vector_db = type(agent.knowledge.vector_db).__name__
            capabilities['knowledgeType'] = f"{knowledge_type} ({vector_db})"
        
        # Check for learning
        if hasattr(agent, 'learning') and agent.learning:
            capabilities['hasLearning'] = True
            learning_type = type(agent.learning).__name__
            capabilities['learningType'] = learning_type
        
        # Check for tools
        if hasattr(agent, 'tools') and agent.tools:
            capabilities['hasTools'] = True
        
        # Extract model info
        if hasattr(agent, 'model') and agent.model:
            model = agent.model
            capabilities['modelInfo'] = {
                'provider': type(model).__name__.replace('Chat', '').replace('Responses', ''),
                'modelId': getattr(model, 'id', 'Unknown'),
                'name': getattr(model, 'name', None) or getattr(model, 'id', 'Unknown'),
            }
        
        return capabilities
    
    def _serialize_team_members(self, team, module: dict, agent_type: str) -> list:
        """Serialize individual team members"""
        import inspect
        
        members = []
        
        for member in team.members:
            if not hasattr(member, 'name'):
                continue
            
            member_id = f"{module['key']}-{member.name.lower().replace(' ', '-').replace('/', '-')}"
            
            tools = []
            if hasattr(member, 'tools') and member.tools:
                for tool in member.tools:
                    # Check if it's a tool object from agno framework
                    tool_class_name = tool.__class__.__name__
                    tool_module = str(type(tool).__module__)
                    is_tool_object = (
                        tool_class_name.endswith('Tools') or 
                        tool_class_name in ['Tool', 'AgnoTool'] or
                        'agno.tools' in tool_module
                    )
                    
                    if is_tool_object:
                        # Handle tool objects (like ReasoningTools, DuckDuckGoTools, ExaTools, etc.)
                        tool_name = getattr(tool, 'name', tool_class_name)
                        tool_desc = getattr(tool, '__doc__', None) or tool.__class__.__doc__ or f'{tool_class_name} from agno framework'
                        tool_code = None
                        tool_params = []
                        # @tool-decorated functions are wrapped as Function objects with an entrypoint
                        entrypoint = getattr(tool, 'entrypoint', None)
                        if entrypoint and callable(entrypoint):
                            try:
                                tool_code = inspect.getsource(entrypoint)
                            except (TypeError, OSError):
                                pass
                            try:
                                sig = inspect.signature(entrypoint)
                                tool_params = list(sig.parameters.keys())
                            except (ValueError, TypeError):
                                pass
                            if not tool_desc or 'from agno framework' in tool_desc:
                                tool_desc = entrypoint.__doc__ or tool_desc
                        tool_info = {
                            'name': tool_name,
                            'description': tool_desc,
                            'params': tool_params,
                            'code': tool_code,
                        }
                        tools.append(tool_info)
                    elif callable(tool) and hasattr(tool, '__name__'):
                        # Handle callable functions (plain tool functions)
                        tool_info = {
                            'name': tool.__name__,
                            'description': tool.__doc__ if hasattr(tool, '__doc__') else 'No description',
                            'params': [],
                            'code': None,
                        }
                        
                        # Add source code if available
                        try:
                            tool_info['code'] = inspect.getsource(tool)
                        except (TypeError, OSError):
                            pass
                        
                        # Extract parameter names
                        try:
                            sig = inspect.signature(tool)
                            tool_info['params'] = list(sig.parameters.keys())
                        except (ValueError, TypeError):
                            pass
                        
                        tools.append(tool_info)
            
            # Extract and clean description
            description = getattr(member, 'description', f"Specialized agent in {module['name']}")
            if description and isinstance(description, str):
                description = description.strip()
            
            # Extract and clean instructions (handle both string and list)
            instructions = getattr(member, 'instructions', None)
            if instructions:
                if isinstance(instructions, list):
                    instructions = '\n'.join(str(item) for item in instructions)
                elif isinstance(instructions, str):
                    instructions = instructions.strip()
            
            # Extract agent capabilities
            capabilities = self._extract_agent_capabilities(member)
            
            # Extract sample query
            sample_query = getattr(member, 'sample_query', None)
            
            members.append({
                'agentId': member_id,
                'name': member.name,
                'description': description,
                'module': module['name'],
                'moduleId': module['key'],
                'moduleName': module['name'],
                'instructions': instructions,
                'tools': tools,
                'agentType': agent_type,
                'type': 'agent',
                'teamMembers': None,
                'capabilities': capabilities,
                'sampleQuery': sample_query,
            })
        
        return members
    
    def _serialize_single_agent(self, agent, module: dict, agent_type: str) -> dict:
        """Serialize single agent"""
        import inspect
        
        agent_name = getattr(agent, 'name', 'Unknown')
        logger.info(f"=== Serializing agent: {agent_name} ===")
        
        tools = []
        if hasattr(agent, 'tools') and agent.tools:
            logger.info(f"Serializing tools for agent '{agent_name}': {len(agent.tools)} total tools")
            for tool in agent.tools:
                # Check if it's a tool object from agno framework (has class name ending in Tools or specific patterns)
                tool_class_name = tool.__class__.__name__
                tool_module = str(type(tool).__module__)
                is_tool_object = (
                    tool_class_name.endswith('Tools') or 
                    tool_class_name in ['Tool', 'AgnoTool'] or
                    'agno.tools' in tool_module
                )
                
                # Debug logging (using info level for visibility)
                logger.info(f"  Tool #{len(tools)+1}: {tool_class_name}, Module: {tool_module}, IsToolObject: {is_tool_object}")
                
                if is_tool_object:
                    # Handle tool objects (like ReasoningTools, DuckDuckGoTools, ExaTools, etc.)
                    tool_name = getattr(tool, 'name', tool_class_name)
                    tool_desc = getattr(tool, '__doc__', None) or tool.__class__.__doc__ or f'{tool_class_name} from agno framework'
                    tool_code = None
                    tool_params = []
                    # @tool-decorated functions are wrapped as Function objects with an entrypoint
                    entrypoint = getattr(tool, 'entrypoint', None)
                    if entrypoint and callable(entrypoint):
                        try:
                            tool_code = inspect.getsource(entrypoint)
                        except (TypeError, OSError):
                            pass
                        try:
                            sig = inspect.signature(entrypoint)
                            tool_params = list(sig.parameters.keys())
                        except (ValueError, TypeError):
                            pass
                        if not tool_desc or 'from agno framework' in tool_desc:
                            tool_desc = entrypoint.__doc__ or tool_desc
                    tool_info = {
                        'name': tool_name,
                        'description': tool_desc,
                        'params': tool_params,
                        'code': tool_code,
                    }
                    tools.append(tool_info)
                    logger.info(f"✓ Added tool object: {tool_info['name']}")
                elif callable(tool) and hasattr(tool, '__name__'):
                    # Handle callable functions (plain tool functions)
                    tool_info = {
                        'name': tool.__name__,
                        'description': tool.__doc__ if hasattr(tool, '__doc__') else 'No description',
                        'params': [],
                        'code': None,
                    }
                    
                    # Add source code if available
                    try:
                        tool_info['code'] = inspect.getsource(tool)
                    except (TypeError, OSError):
                        pass
                    
                    # Extract parameter names
                    try:
                        sig = inspect.signature(tool)
                        tool_info['params'] = list(sig.parameters.keys())
                    except (ValueError, TypeError):
                        pass
                    
                    tools.append(tool_info)
                    logger.info(f"✓ Added callable tool: {tool_info['name']}")
                else:
                    logger.warning(f"⚠ Skipped tool: {tool_class_name} (callable={callable(tool)}, has__name__={hasattr(tool, '__name__')})")
        
        # Extract and clean description
        description = getattr(agent, 'description', f"{module['name']} agent")
        if description and isinstance(description, str):
            description = description.strip()
        
        # Extract and clean instructions (handle both string and list)
        instructions = getattr(agent, 'instructions', None)
        if instructions:
            if isinstance(instructions, list):
                instructions = '\n'.join(str(item) for item in instructions)
            elif isinstance(instructions, str):
                instructions = instructions.strip()
        
        # Extract agent capabilities and configuration
        capabilities = self._extract_agent_capabilities(agent)
        
        # Extract sample query
        sample_query = getattr(agent, 'sample_query', None)
        
        return {
            'agentId': module['key'],
            'name': getattr(agent, 'name', module['name']),
            'description': description,
            'module': module['name'],
            'moduleId': module['key'],
            'moduleName': module['name'],
            'instructions': instructions,
            'tools': tools,
            'agentType': agent_type,
            'type': 'agent',
            'teamMembers': None,
            'capabilities': capabilities,
            'sampleQuery': sample_query,
        }
    
    def handle_chat(self, data: dict) -> dict:
        """Handle agent chat requests"""
        try:
            # Extract request data
            message = data.get('message', '')
            module_id = data.get('moduleId')
            agent_id = data.get('agentId')
            session_id = data.get('sessionId', 'default_session')
            
            if not message:
                return {'success': False, 'error': 'No message provided'}
            
            # Determine target module
            target_module = self._determine_target_module(agent_id, module_id)
            if not target_module:
                return {
                    'success': False,
                    'error': f'Module not specified. Available: {list(self.manager_registry.keys())}'
                }
            
            # Check if module exists
            if target_module not in self.manager_registry:
                return {
                    'success': False,
                    'error': f'Module {target_module} not loaded. Available: {list(self.manager_registry.keys())}'
                }
            
            # Set up API keys from request
            api_manager = APIKeyManager(data)
            api_manager.set_environment_variables()
            
            # Handle model configuration from client
            model_config = data.get('modelConfig', {})
            model_provider = model_config.get('modelProvider')
            model_id = model_config.get('modelId')
            
            if model_provider and model_id:
                logger.info(f"Client model selection - Provider: {model_provider}, Model: {model_id}")
                
                # Update agent/team model dynamically
                manager = self.manager_registry.get(target_module)
                if manager:
                    try:
                        # Import model based on provider
                        if model_provider == 'openai':
                            from agno.models.openai import OpenAIChat
                            new_model = OpenAIChat(id=model_id)
                        elif model_provider == 'mistral':
                            from agno.models.mistral import MistralChat
                            new_model = MistralChat(id=model_id)
                        elif model_provider == 'anthropic':
                            from agno.models.anthropic import AnthropicChat
                            new_model = AnthropicChat(id=model_id)
                        else:
                            logger.warning(f"Unknown model provider: {model_provider}")
                            new_model = None
                        
                        # Update model for team and all members
                        if new_model:
                            # Update team model (if it's a TeamAdapter, access the underlying team)
                            actual_team = manager.team if hasattr(manager, 'team') else manager
                            actual_team.model = new_model
                            logger.info(f"✓ Updated team model to {model_provider}/{model_id}")
                            
                            # Update all member agents' models
                            if hasattr(actual_team, 'members'):
                                for member in actual_team.members:
                                    if hasattr(member, 'model'):
                                        member.model = new_model
                                logger.info(f"✓ Updated {len(actual_team.members)} member agents' models")
                    
                    except Exception as e:
                        logger.warning(f"Could not update model dynamically: {e}")
            
            # Get or create conversation history for this session
            if session_id not in self.conversation_history:
                self.conversation_history[session_id] = []
            
            history = self.conversation_history[session_id]
            
            # Check module requirements
            if target_module in self.module_requirements:
                reqs = self.module_requirements[target_module]
                # Support both key names ('required_api_keys' and 'required_keys')
                required_keys = reqs.get('required_api_keys') or reqs.get('required_keys', [])
                is_valid, error_msg = api_manager.validate_requirements(required_keys)
                
                if not is_valid:
                    custom_error = reqs.get('error_message', error_msg)
                    return {'success': False, 'error': custom_error}
            
            # Handle file paths
            file_paths = data.get('filePaths', {})
            knowledge_file_path = FileHandler.resolve_path(file_paths.get('knowledgeFilePath', ''))
            context_file_path = file_paths.get('contextFilePath', '')  # Don't resolve yet, may contain multiple comma-separated paths
            
            # Load knowledge file
            knowledge_status = None
            if knowledge_file_path:
                # Try to ingest into agent's knowledge base
                agent_instance = AgentRouter.get_agent_instance(target_module)
                ingested = False
                
                if agent_instance and hasattr(agent_instance, 'ingest_document'):
                    ingest_result = agent_instance.ingest_document(file_path=knowledge_file_path)
                    if ingest_result.get('success'):
                        knowledge_status = f"[✓ {ingest_result.get('message')}]"
                        logger.info("✓ Knowledge ingested into vector database")
                        ingested = True
                    else:
                        logger.warning(f"Knowledge ingestion failed: {ingest_result.get('error')}")
                
                # If ingestion failed or not available, include as inline text
                if not ingested:
                    knowledge_content = FileHandler.load_knowledge_file(knowledge_file_path)
                    if knowledge_content:
                        knowledge_status = "\n=== KNOWLEDGE BASE (inline) ===\n" + knowledge_content + "\n=== END KNOWLEDGE BASE ===\n"
                        logger.info("✓ Knowledge loaded as inline text (vector DB not available)")
            
            # Load data files (support multiple comma-separated paths)
            loaded_data_files = []
            if context_file_path:
                # Split comma-separated paths
                file_paths_list = [p.strip() for p in context_file_path.split(',') if p.strip()]
                
                for file_path in file_paths_list:
                    resolved_path = FileHandler.resolve_path(file_path)
                    loaded = FileHandler.load_data_file(resolved_path)
                    if loaded:
                        loaded_data_files.append(loaded)
                
                logger.info(f"📂 Loaded {len(loaded_data_files)} data file(s)")
            
            # Get additional instructions
            additional_instructions = data.get('instructions', '') or data.get('additionalInstructions', '')
            
            # Prepare conversation history for context (last 5 exchanges)
            conversation_context = None
            if history:
                recent_history = history[-10:]  # Last 10 messages (5 exchanges)
                conversation_context = []
                for i in range(0, len(recent_history), 2):
                    if i + 1 < len(recent_history):
                        conversation_context.append({
                            'user': recent_history[i]['content'],
                            'assistant': recent_history[i + 1]['content']
                        })
            
            # Build data summary and content for multiple files
            data_summary = None
            data_content = None
            
            if loaded_data_files:
                # Create summary for all files
                total_records = sum(f.get('records', 0) for f in loaded_data_files)
                summaries = [self._get_data_summary(f) for f in loaded_data_files]
                data_summary = f"{len(loaded_data_files)} data file(s) provided with {total_records} datasets"
                
                # For small datasets (each file is 1 record), include all content
                if total_records <= 20:
                    # Merge all data into a single structure
                    if len(loaded_data_files) == 1:
                        data_content = loaded_data_files[0].get('data')
                    else:
                        # Multiple files - create an array of all datasets
                        data_content = [f.get('data') for f in loaded_data_files]
                else:
                    # For larger datasets, include only summaries
                    data_content = [
                        {
                            'file_type': f.get('type'),
                            'record_count': f.get('records'),
                            'data_preview': str(f.get('data'))[:300]
                        }
                        for f in loaded_data_files
                    ]
            
            # Build final message using MessageBuilder
            final_message = MessageBuilder.build(
                user_message=message,
                conversation_history=conversation_context,
                knowledge_status=knowledge_status,
                data_summary=data_summary,
                data_content=data_content,
                additional_instructions=additional_instructions,
            )
            
            # Debug logging
            logger.info(f"📊 Data files loaded: {len(loaded_data_files)}, Total records: {sum(f.get('records', 0) for f in loaded_data_files) if loaded_data_files else 0}")
            logger.info(f"📝 Final message length: {len(final_message)} chars")
            if loaded_data_files:
                logger.info(f"📋 Data summary: {data_summary}")
            
            # Resolve target: individual team member or full team
            manager = self.manager_registry[target_module]
            resolved_agent = None
            resolved_agent_name = None

            # agentId pattern for individual members: "{module_key}-{member-name-slug}"
            # The team itself uses agentId == module_key
            if agent_id and agent_id != target_module:
                actual_team = manager.team if hasattr(manager, 'team') else manager
                if hasattr(actual_team, 'members'):
                    for member in actual_team.members:
                        member_id = f"{target_module}-{member.name.lower().replace(' ', '-').replace('/', '-')}"
                        if member_id == agent_id:
                            resolved_agent = member
                            resolved_agent_name = member.name
                            logger.info(f"✓ Routing to individual agent: {member.name} (id={agent_id})")
                            break
                if not resolved_agent:
                    logger.warning(f"agentId '{agent_id}' not found in team members, falling back to team")

            # Execute agent — individual or team
            if resolved_agent is not None:
                logger.info(f"Executing individual agent '{resolved_agent_name}' (session: {session_id})...")
                result = self._run_agent(resolved_agent, final_message)
            else:
                logger.info(f"Executing {target_module} team (session: {session_id})...")
                result = AgentRouter.handle(target_module, final_message)
                resolved_agent_name = getattr(manager, 'name', target_module.replace('_', ' ').title())

            # Store conversation in history
            history.append({'role': 'user', 'content': message})
            history.append({'role': 'assistant', 'content': result})
            
            # Limit history to last 50 messages (25 exchanges)
            if len(history) > 50:
                self.conversation_history[session_id] = history[-50:]
            
            module_name = next((m['name'] for m in self.modules if m['key'] == target_module), target_module)
            
            # Build response
            return {
                'success': True,
                'data': {
                    'response': result,
                    'agentId': agent_id or target_module,
                    'agentName': resolved_agent_name,
                    'module': module_name,
                    'moduleId': target_module,
                    'timestamp': datetime.datetime.now().isoformat(),
                    'sessionId': session_id,
                    'context': None
                }
            }
        
        except Exception as e:
            logger.error(f"Error in chat handler: {e}", exc_info=True)
            return {'success': False, 'error': str(e)}
    
    def _get_data_summary(self, loaded_data: Optional[dict]) -> Optional[str]:
        """Get summary string for loaded data"""
        if not loaded_data:
            return None
        
        data_type = loaded_data.get('type', 'unknown')
        record_count = loaded_data.get('records', 0)
        return f"Data file: {data_type.upper()}, {record_count} records"
    
    def _run_agent(self, agent, message: str) -> str:
        """Run a single agent and return the response as a string (handles streaming)."""
        if hasattr(agent, 'run'):
            response = agent.run(message)
        elif hasattr(agent, 'chat'):
            response = agent.chat(message)
        elif callable(agent):
            response = agent(message)
        else:
            raise ValueError(f"Agent {agent} is not callable")

        # Handle streaming / generator responses
        if hasattr(response, '__iter__') and not isinstance(response, (str, bytes)):
            try:
                last_chunk = None
                for chunk in response:
                    last_chunk = chunk
                if last_chunk is not None:
                    return AgentRouter._parse_reasoning_response(
                        str(last_chunk.content if hasattr(last_chunk, 'content') else last_chunk)
                    )
                return ""
            except TypeError:
                pass

        text = str(response.content if hasattr(response, 'content') else response)
        return AgentRouter._parse_reasoning_response(text)

    def _determine_target_module(self, agent_id: Optional[str], module_id: Optional[str]) -> Optional[str]:
        """Determine which module to route the request to"""
        if module_id:
            return module_id
        
        if agent_id:
            for module in self.modules:
                if agent_id.startswith(module['key']):
                    return module['key']
        
        # Default to first available module
        if self.manager_registry:
            return list(self.manager_registry.keys())[0]
        
        return None
    
    def handle_ping(self, data: dict) -> dict:
        """Health check handler"""
        return {
            'success': True,
            'data': {
                'status': 'healthy',
                'service': self.agent_name,
                'modules': list(self.manager_registry.keys()),
                'architecture': 'single-instance',
                'timestamp': datetime.datetime.now().isoformat()
            }
        }


__all__ = ['BaseAgentService']
