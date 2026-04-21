#!/usr/bin/env python3
"""
Test ALL knowledge bases initialization in finance-agent to verify vector DB setup.
"""
import sys
import os

sys.path.insert(0, '/app')
sys.path.insert(0, '/app/shared')
# OPENAI_API_KEY must be set in the environment before running this script

print("=" * 80)
print("COMPREHENSIVE KB INITIALIZATION TEST - All Finance Agent Modules")
print("=" * 80)

test_cases = [
    {
        'module': 'accounting_controller_module',
        'agent_name': 'Accounting Entry Validator',
        'import_path': 'modules.accounting_controller_module.agents.accounting_entry_validator',
        'agent_class': 'Accounting_Entry_Validator',
        'knowledge_import': 'modules.accounting_controller_module.agents._knowledge',
        'knowledge_var': 'accounting_entry_validator_knowledge',
        'test_query': 'What are the anomaly detection indicators?'
    },
    {
        'module': 'accounting_controller_module',
        'agent_name': 'Compliance Audit Agent',
        'import_path': 'modules.accounting_controller_module.agents.compliance_audit_agent',
        'agent_class': 'Compliance_Audit_Agent',
        'knowledge_import': 'modules.accounting_controller_module.agents._knowledge',
        'knowledge_var': 'compliance_audit_knowledge',
        'test_query': 'What are the compliance checks?'
    },
]

results = {}

for test in test_cases:
    print(f"\n{'=' * 80}")
    print(f"Testing: {test['agent_name']}")
    print(f"{'=' * 80}")
    
    try:
        # Import knowledge
        print(f"\n[1] Importing knowledge...")
        knowledge_module = __import__(test['knowledge_import'], fromlist=[test['knowledge_var']])
        kb = getattr(knowledge_module, test['knowledge_var'])
        
        print(f"✓ Knowledge imported: {type(kb).__name__}")
        
        # Check vector DB
        has_vector_db = hasattr(kb, 'vector_db') and kb.vector_db is not None
        print(f"  Vector DB: {'✓ Configured' if has_vector_db else '✗ NOT configured'}")
        
        if has_vector_db:
            print(f"    Type: {type(kb.vector_db).__name__}")
            if hasattr(kb.vector_db, 'table_name'):
                print(f"    Table: {kb.vector_db.table_name}")
        
        # Import agent
        print(f"\n[2] Importing agent...")
        agent_module = __import__(test['import_path'], fromlist=[test['agent_class']])
        agent = getattr(agent_module, test['agent_class'])
        
        print(f"✓ Agent imported: {agent.name}")
        print(f"  Has knowledge: {agent.knowledge is not None}")
        print(f"  Search knowledge: {agent.search_knowledge}")
        
        # Critical check: Agent must have knowledge AND vector DB for search to work
        if agent.knowledge and agent.search_knowledge:
            if has_vector_db:
                print(f"✓ Agent properly configured for knowledge search")
                results[test['agent_name']] = 'PASS - Vector DB configured'
            else:
                print(f"✗ WARNING: Agent has search_knowledge=True but NO vector DB!")
                print(f"  Knowledge search will NOT work properly")
                results[test['agent_name']] = 'FAIL - No vector DB'
        elif agent.knowledge and not agent.search_knowledge:
            print(f"⚠ Agent has knowledge but search_knowledge=False (intentional?)")
            results[test['agent_name']] = 'INFO - Search disabled'
        else:
            print(f"✗ Agent has no knowledge attached")
            results[test['agent_name']] = 'FAIL - No knowledge'
            
    except Exception as e:
        print(f"✗ Error: {e}")
        results[test['agent_name']] = f'ERROR - {str(e)[:50]}'

# Summary
print(f"\n{'=' * 80}")
print("SUMMARY - Knowledge Base Configuration")
print(f"{'=' * 80}")

pass_count = sum(1 for v in results.values() if v.startswith('PASS'))
fail_count = sum(1 for v in results.values() if v.startswith('FAIL'))

for agent_name, status in results.items():
    symbol = '✓' if status.startswith('PASS') else '✗' if status.startswith('FAIL') else '⚠'
    print(f"{symbol} {agent_name}: {status}")

print(f"\n{'=' * 80}")
print(f"Total: {len(results)} agents tested")
print(f"  ✓ Properly configured: {pass_count}")
print(f"  ✗ Issues found: {fail_count}")
print(f"{'=' * 80}")

if fail_count == 0:
    print("\n✓✓✓ ALL AGENTS PROPERLY CONFIGURED ✓✓✓")
    exit(0)
else:
    print(f"\n✗ {fail_count} agent(s) need vector DB configuration")
    exit(1)
