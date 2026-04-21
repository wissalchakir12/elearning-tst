import os
import json
import pika
import logging
from typing import Optional, Dict, Any
from dotenv import load_dotenv
from managers_registry import MANAGER_BY_MODULE

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODULES = [
    {"key": "reporting", "name": "Financial Reporting Module"},
    {"key": "esg", "name": "ESG Module"},
    {"key": "actuarial", "name": "Actuarial Modeling Module"},
    {"key": "alm", "name": "Asset-Liability Management Module"},
    {"key": "accounting", "name": "Accounting Module"},
    {"key": "tax", "name": "Tax Specialist Module"},
    {"key": "treasury", "name": "Treasury Module"},
    {"key": "csrd", "name": "CSRD Compliance & Reporting"},
]

class AgentRouter:
    _handlers = {}

    @classmethod
    def register(cls, module_key: str, handler):
        cls._handlers[module_key] = handler

    @classmethod
    def handle(cls, module_key: str, user_text: str):
        handler = cls._handlers.get(module_key)
        if not handler:
            logger.warning(f"No handler for module {module_key}")
            return f"Module {module_key} not available"
        try:
            response = handler(user_text)
            return str(response.content if hasattr(response, 'content') else response)
        except Exception as e:
            logger.error(f"Handler error for {module_key}: {e}")
            return f"Error: {e}"

def _make_handler(team):
    def handler(user_text: str):
        try:
            if hasattr(team, 'run'):
                return team.run(user_text)
            elif hasattr(team, 'chat'):
                return team.chat(user_text)
            else:
                return team(user_text)
        except Exception as e:
            logger.error(f"Team execution error: {e}")
            raise
    return handler

for module_key, manager in MANAGER_BY_MODULE.items():
    AgentRouter.register(module_key, _make_handler(manager))
    logger.info(f"Registered handler for module: {module_key}")

def serialize_tool(tool):
    """Serialize a tool object to a dict with name, description, and code."""
    import inspect
    
    try:
        # Tool serialization (extracts name, description, code, sampleData)
        
        # Unwrap Agno tool wrappers - try multiple approaches
        actual_tool = tool
        
        # Try common wrapper attributes
        for attr in ['function', 'func', '__wrapped__', 'entrypoint']:
            if hasattr(tool, attr):
                potential_tool = getattr(tool, attr)
                logger.info(f"Found {attr}: {type(potential_tool)}")
                if inspect.isfunction(potential_tool) or inspect.ismethod(potential_tool):
                    actual_tool = potential_tool
                    logger.info(f"Unwrapped to: {actual_tool.__name__ if hasattr(actual_tool, '__name__') else 'unknown'}")
                    break
        
        # Determine tool name
        if inspect.isfunction(actual_tool):
            tool_name = actual_tool.__name__
        elif inspect.isfunction(tool):
            tool_name = tool.__name__
        elif hasattr(tool, 'name'):
            tool_name = tool.name
        elif hasattr(actual_tool, '__name__'):
            tool_name = actual_tool.__name__
        elif hasattr(tool, '__class__'):
            tool_name = tool.__class__.__name__
        else:
            tool_name = str(tool)
        
        logger.info(f"Tool name: {tool_name}")
        
        # Get description - try actual_tool first, then tool
        tool_description = (
            getattr(actual_tool, 'description', None) or 
            getattr(actual_tool, '__doc__', None) or
            getattr(tool, 'description', None) or 
            getattr(tool, '__doc__', None) or 
            f"Tool: {tool_name}"
        )
        
        # Get sample data if available
        tool_sample_data = (
            getattr(actual_tool, 'sampleData', None) or
            getattr(tool, 'sampleData', None)
        )
        
        # Try to extract source code
        tool_code = ''
        try:
            # Try actual_tool first (unwrapped)
            if inspect.isfunction(actual_tool):
                tool_code = inspect.getsource(actual_tool)
            elif inspect.ismethod(actual_tool):
                tool_code = inspect.getsource(actual_tool)
            # Then try the original tool
            elif inspect.isfunction(tool):
                tool_code = inspect.getsource(tool)
            elif inspect.ismethod(tool):
                tool_code = inspect.getsource(tool)
            # For class instances, try to get the run or __call__ method
            elif hasattr(tool, 'run') and callable(tool.run):
                tool_code = inspect.getsource(tool.run)
            elif hasattr(tool, '__call__'):
                try:
                    tool_code = inspect.getsource(tool.__call__)
                except (OSError, TypeError):
                    # If __call__ is not available, try getting the class source
                    try:
                        tool_code = inspect.getsource(tool.__class__)
                    except:
                        pass
        except (OSError, TypeError, AttributeError) as e:
            # Last resort: indicate it's a built-in
            tool_code = f"# Built-in tool: {tool_name}\n# Source code not available for inspection"
        
        return {
            'name': tool_name,
            'description': tool_description,
            'code': tool_code if tool_code else None,
            'sampleData': json.dumps(tool_sample_data) if tool_sample_data else None
        }
    except Exception as e:
        logger.error(f"Error serializing tool: {e}")
        return {
            'name': str(tool),
            'description': 'Tool description unavailable',
            'code': f"# Error extracting tool: {str(e)}"
        }

def extract_agent_capabilities(agent) -> dict:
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


class FinanceAgentService:
    def __init__(self):
        self.rabbitmq_url = os.getenv('RABBITMQ_URL', 'amqp://admin:admin123@localhost:5672')
        self.queue_name = os.getenv('RABBITMQ_QUEUE', 'finance_agent_queue')
        
    def connect_rabbitmq(self):
        params = pika.URLParameters(self.rabbitmq_url)
        self.connection = pika.BlockingConnection(params)
        self.channel = self.connection.channel()
        self.channel.queue_declare(queue=self.queue_name, durable=False)
        logger.info(f"Connected to RabbitMQ, listening on queue: {self.queue_name}")
    
    def load_knowledge_file(self, file_path: str) -> Optional[str]:
        """Load knowledge base file (.md, .txt) and return its content"""
        try:
            base_dir = Path(__file__).parent
            full_path = base_dir / file_path
            
            if not full_path.exists():
                logger.warning(f"Knowledge file not found: {full_path}")
                return None
            
            with open(full_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            logger.info(f"Loaded knowledge file: {full_path} ({len(content)} chars)")
            return content
        except Exception as e:
            logger.error(f"Error loading knowledge file {file_path}: {e}")
            return None
    
    def load_data_file(self, file_path: str) -> Optional[Dict[str, Any]]:
        """Load data file (.csv, .json, .xlsx) and return structured data"""
        try:
            base_dir = Path(__file__).parent
            full_path = base_dir / file_path
            
            if not full_path.exists():
                logger.warning(f"Data file not found: {full_path}")
                return None
            
            file_ext = full_path.suffix.lower()
            
            if file_ext == '.csv':
                df = pd.read_csv(full_path)
                data = {
                    'type': 'csv',
                    'records': len(df),
                    'columns': df.columns.tolist(),
                    'data': df.to_dict(orient='records'),
                    'summary': df.describe().to_dict() if not df.empty else {}
                }
            elif file_ext == '.json':
                with open(full_path, 'r', encoding='utf-8') as f:
                    json_data = json.load(f)
                data = {
                    'type': 'json',
                    'data': json_data,
                    'records': len(json_data) if isinstance(json_data, list) else 1
                }
            elif file_ext in ['.xlsx', '.xls']:
                df = pd.read_excel(full_path)
                data = {
                    'type': 'excel',
                    'records': len(df),
                    'columns': df.columns.tolist(),
                    'data': df.to_dict(orient='records'),
                    'summary': df.describe().to_dict() if not df.empty else {}
                }
            else:
                # Try reading as text
                with open(full_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                data = {
                    'type': 'text',
                    'content': content,
                    'size': len(content)
                }
            
            logger.info(f"Loaded data file: {full_path} ({data.get('type', 'unknown')})")
            return data
        except Exception as e:
            logger.error(f"Error loading data file {file_path}: {e}")
            return None
        
    def handle_message(self, ch, method, properties, body):
        try:
            message = json.loads(body)
            pattern = message.get('pattern', '')
            data = message.get('data', {})
            
            logger.info(f"Received message: {pattern}")
            
            if pattern == 'agent.list':
                response = self.handle_list_agents(data)
            elif pattern == 'module.list':
                response = self.handle_list_modules(data)
            elif pattern == 'agent.chat':
                response = self.handle_chat(data)
            elif pattern == 'ping':
                response = self.handle_ping(data)
            else:
                response = {
                    'success': False,
                    'error': f'Unknown pattern: {pattern}'
                }
            
            ch.basic_publish(
                exchange='',
                routing_key=properties.reply_to,
                properties=pika.BasicProperties(
                    correlation_id=properties.correlation_id
                ),
                body=json.dumps(response)
            )
            ch.basic_ack(delivery_tag=method.delivery_tag)
            
        except Exception as e:
            logger.error(f"Error handling message: {e}")
            import traceback
            error_trace = traceback.format_exc()
            logger.error(error_trace)
            error_response = {
                'success': False,
                'error': str(e)
            }
            ch.basic_publish(
                exchange='',
                routing_key=properties.reply_to,
                properties=pika.BasicProperties(
                    correlation_id=properties.correlation_id
                ),
                body=json.dumps(error_response)
            )
            ch.basic_ack(delivery_tag=method.delivery_tag)
    
    def handle_list_modules(self, data):
        modules = [
            {
                'id': m['key'],
                'name': m['name'],
                'agentCount': 1 if m['key'] in MANAGER_BY_MODULE else 0,
                'active': m['key'] in MANAGER_BY_MODULE
            }
            for m in MODULES
        ]
        return {
            'success': True,
            'data': modules
        }
    
    def handle_list_agents(self, data):
        module_id = data.get('moduleId')
        
        agents = []
        for module in MODULES:
            if module_id and module['key'] != module_id:
                continue
            
            manager = MANAGER_BY_MODULE.get(module['key'])
            if manager:
                # Check if this is a Team with members
                if hasattr(manager, 'members') and manager.members:
                    # First, add the Team coordinator itself
                    member_ids = []
                    for member in manager.members:
                        member_id = f"{module['key']}-{member.name.lower().replace(' ', '-').replace('/', '-')}" if hasattr(member, 'name') else f"{module['key']}-member"
                        member_ids.append(member_id)
                    
                    # Extract and clean team description
                    team_description = manager.description if hasattr(manager, 'description') else f"Team coordinator for {module['name']}"
                    if team_description:
                        team_description = team_description.strip()
                    
                    # Extract and clean team instructions (handle both string and list)
                    team_instructions = manager.instructions if hasattr(manager, 'instructions') else None
                    if team_instructions:
                        if isinstance(team_instructions, list):
                            team_instructions = '\n'.join(team_instructions)
                        elif isinstance(team_instructions, str):
                            team_instructions = team_instructions.strip()
                    
                    # Extract team capabilities
                    capabilities = extract_agent_capabilities(manager)
                    
                    agents.append({
                        'agentId': module['key'],
                        'name': manager.name if hasattr(manager, 'name') else module['name'],
                        'description': team_description,
                        'module': module['name'],
                        'moduleId': module['key'],
                        'moduleName': module['name'],
                        'instructions': team_instructions,
                        'tools': [],
                        'agentType': 'finance',
                        'type': 'team',
                        'teamMembers': member_ids,
                        'capabilities': capabilities,
                    })
                    
                    # Then add individual team members
                    for member in manager.members:
                        member_id = f"{module['key']}-{member.name.lower().replace(' ', '-').replace('/', '-')}" if hasattr(member, 'name') else f"{module['key']}-member"
                        
                        # Extract and clean description
                        description = member.description if hasattr(member, 'description') else ''
                        if description:
                            description = description.strip()
                        
                        # Extract and clean instructions (handle both string and list)
                        instructions = member.instructions if hasattr(member, 'instructions') else None
                        if instructions:
                            if isinstance(instructions, list):
                                instructions = '\n'.join(instructions)
                            elif isinstance(instructions, str):
                                instructions = instructions.strip()
                        
                        # Extract agent capabilities
                        capabilities = extract_agent_capabilities(member)
                        
                        agents.append({
                            'agentId': member_id,
                            'name': member.name if hasattr(member, 'name') else 'Agent',
                            'description': description,
                            'module': module['name'],
                            'moduleId': module['key'],
                            'moduleName': module['name'],
                            'instructions': instructions,
                            'tools': [serialize_tool(tool) for tool in (member.tools if hasattr(member, 'tools') and member.tools else [])],
                            'sampleData': json.dumps({k: v for tool in (member.tools if hasattr(member, 'tools') and member.tools else []) for k, v in (json.loads(serialize_tool(tool).get('sampleData') or '{}') if serialize_tool(tool).get('sampleData') else {}).items()}) if any(serialize_tool(tool).get('sampleData') for tool in (member.tools if hasattr(member, 'tools') and member.tools else [])) else None,
                            'agentType': 'finance',
                            'type': 'agent',
                            'teamMembers': None,
                            'capabilities': capabilities,
                        })
                else:
                    # Single agent (not a team)
                    # Serialize all tools first
                    serialized_tools = []
                    merged_sample_data = {}
                    if hasattr(manager, 'tools') and manager.tools:
                        for tool in manager.tools:
                            serialized = serialize_tool(tool)
                            serialized_tools.append(serialized)
                            # Merge sample data from all tools
                            if serialized.get('sampleData'):
                                tool_sample = json.loads(serialized['sampleData'])
                                merged_sample_data.update(tool_sample)
                    
                    # Extract and clean description
                    description = manager.description if hasattr(manager, 'description') else f"Agent for {module['name']}"
                    if description:
                        description = description.strip()
                    
                    # Extract and clean instructions (handle both string and list)
                    instructions = manager.instructions if hasattr(manager, 'instructions') else None
                    if instructions:
                        if isinstance(instructions, list):
                            instructions = '\n'.join(instructions)
                        elif isinstance(instructions, str):
                            instructions = instructions.strip()
                    
                    # Extract agent capabilities
                    capabilities = extract_agent_capabilities(manager)
                    
                    agents.append({
                        'agentId': module['key'],
                        'name': manager.name if hasattr(manager, 'name') else module['name'],
                        'description': description,
                        'module': module['name'],
                        'moduleId': module['key'],
                        'moduleName': module['name'],
                        'instructions': instructions,
                        'tools': serialized_tools,
                        'sampleData': json.dumps(merged_sample_data) if merged_sample_data else None,
                        'agentType': 'finance',
                        'type': 'agent',
                        'teamMembers': None,
                        'capabilities': capabilities,
                    })
        
        return {
            'success': True,
            'data': agents
        }
    
    def handle_chat(self, data):
        try:
            message = data.get('message', '')
            module_id = data.get('module') or data.get('moduleId')
            context = data.get('context', {})
            
            # Handle API keys
            api_keys = data.get('apiKeys', {})
            anthropic_api_key = api_keys.get('anthropicApiKey') or data.get('anthropic_api_key') or os.getenv('ANTHROPIC_API_KEY')
            mistral_api_key = api_keys.get('mistralApiKey') or data.get('mistral_api_key') or os.getenv('MISTRAL_API_KEY')
            openai_api_key = api_keys.get('openaiApiKey') or data.get('openai_api_key') or os.getenv('OPENAI_API_KEY')
            
            # Handle model configuration
            model_config = data.get('modelConfig', {})
            model_id = model_config.get('modelId') or 'mistral-large-latest'
            model_provider = model_config.get('modelProvider') or 'mistral'
            
            logger.info(f"Model configuration - Provider: {model_provider}, Model: {model_id}")
            
            # Set environment variables for agent to use (based on selected provider)
            if model_provider == 'mistral' and mistral_api_key:
                os.environ['MISTRAL_API_KEY'] = mistral_api_key
            elif model_provider == 'openai' and openai_api_key:
                os.environ['OPENAI_API_KEY'] = openai_api_key
            elif model_provider == 'anthropic' and anthropic_api_key:
                os.environ['ANTHROPIC_API_KEY'] = anthropic_api_key
            
            # Set all keys for potential multi-provider usage
            if anthropic_api_key:
                os.environ['ANTHROPIC_API_KEY'] = anthropic_api_key
            if mistral_api_key:
                os.environ['MISTRAL_API_KEY'] = mistral_api_key
            if openai_api_key:
                os.environ['OPENAI_API_KEY'] = openai_api_key
            
            # Store model config for potential dynamic agent creation
            context['model_config'] = {
                'provider': model_provider,
                'model_id': model_id
            }
            
            # Handle file paths and load content
            file_paths = data.get('filePaths', {})
            knowledge_file_path = file_paths.get('knowledgeFilePath', '')
            context_file_path = file_paths.get('contextFilePath', '')
            
            # Load and integrate knowledge base files
            additional_knowledge = None
            if knowledge_file_path:
                additional_knowledge = self.load_knowledge_file(knowledge_file_path)
                if additional_knowledge:
                    logger.info(f"Loaded knowledge base: {knowledge_file_path}")
            
            # Load and integrate data files
            loaded_data = None
            if context_file_path:
                loaded_data = self.load_data_file(context_file_path)
                if loaded_data:
                    logger.info(f"Loaded data file: {context_file_path}")
                    # Add data summary to context
                    context['uploaded_data'] = loaded_data
                    # Enhance message with data information
                    if isinstance(loaded_data, dict):
                        data_summary = f"\n\nData uploaded: {loaded_data.get('type', 'unknown')} with {loaded_data.get('records', 0)} records"
                        message = message + data_summary
            
            if not message:
                return {
                    'success': False,
                    'error': 'Message is required'
                }
            
            if not module_id:
                module_id = MODULES[0]['key'] if MODULES else None
            
            if not module_id or module_id not in [m['key'] for m in MODULES]:
                return {
                    'success': False,
                    'error': f'Invalid module: {module_id}'
                }
            
            if module_id not in MANAGER_BY_MODULE:
                return {
                    'success': False,
                    'error': f'Module {module_id} not loaded. Available: {list(MANAGER_BY_MODULE.keys())}'
                }
            
            try:
                # Enhance agent with additional knowledge if provided
                manager = MANAGER_BY_MODULE.get(module_id)
                if additional_knowledge and manager:
                    # Dynamically add knowledge to agent instructions
                    enhanced_message = f"{message}\n\n## Additional Knowledge Base\n{additional_knowledge}"
                    response_text = AgentRouter.handle(module_id, enhanced_message)
                else:
                    response_text = AgentRouter.handle(module_id, message)
                
                module = next((m for m in MODULES if m['key'] == module_id), None)
                
                return {
                    'success': True,
                    'data': {
                        'agentId': module_id,
                        'agentName': manager.name if manager and hasattr(manager, 'name') else module['name'],
                        'module': module['name'] if module else module_id,
                        'response': response_text,
                        'timestamp': str(context),
                        'metadata': {
                            'knowledge_loaded': bool(additional_knowledge),
                            'data_loaded': bool(loaded_data),
                            'data_records': loaded_data.get('records', 0) if loaded_data else 0
                        }
                    }
                }
            except Exception as e:
                logger.error(f"Agent execution error: {e}")
                import traceback
                error_trace = traceback.format_exc()
                logger.error(error_trace)
                return {
                    'success': False,
                    'error': str(e),
                    'error_type': type(e).__name__
                }
                
        except Exception as e:
            import traceback
            error_trace = traceback.format_exc()
            logger.error(f"Error in handle_chat: {error_trace}")
            return {
                'success': False,
                'error': str(e),
                'error_type': type(e).__name__
            }
    
    def handle_ping(self, data):
        return {
            'success': True,
            'message': 'Finance Agent is running',
            'modules': len(MODULES),
            'active_managers': len(MANAGER_BY_MODULE),
            'available_modules': list(MANAGER_BY_MODULE.keys()),
            'timestamp': str(data)
        }
    
    def start(self):
        self.connect_rabbitmq()
        self.channel.basic_qos(prefetch_count=1)
        self.channel.basic_consume(
            queue=self.queue_name,
            on_message_callback=self.handle_message
        )
        
        logger.info(f"Finance Agent Service started. Modules: {len(MODULES)}, Active: {len(MANAGER_BY_MODULE)}")
        logger.info(f"Available modules: {list(MANAGER_BY_MODULE.keys())}")
        logger.info("Waiting for messages...")
        self.channel.start_consuming()

if __name__ == '__main__':
    service = FinanceAgentService()
    service.start()
