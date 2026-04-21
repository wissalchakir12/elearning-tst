#!/usr/bin/env python3
"""
Test vector DB initialization for accounting_entry_validator_knowledge
"""
import sys
import os

sys.path.insert(0, '/app')
sys.path.insert(0, '/app/shared')
# OPENAI_API_KEY must be set in the environment before running this script
os.environ['USE_VECTOR_DB'] = '1'
os.environ['PGVECTOR_DB_URL'] = 'postgresql+psycopg2://finance_user:finance_pass@postgres_finance:5432/finance_db'

print("=" * 80)
print("VECTOR DB INITIALIZATION TEST - Production EC2")
print("=" * 80)

# Test 1: Check postgres connection
print("\n[Test 1] PostgreSQL Connection...")
try:
    import psycopg2
    conn = psycopg2.connect(
        host='postgres_finance',
        database='finance_db',
        user='finance_user',
        password='finance_pass'
    )
    cur = conn.cursor()
    cur.execute("SELECT version();")
    version = cur.fetchone()[0]
    print(f"✓ Connected to PostgreSQL")
    print(f"  Version: {version[:80]}...")
    
    cur.execute("SELECT * FROM pg_extension WHERE extname='vector';")
    vector_ext = cur.fetchone()
    if vector_ext:
        print(f"✓ pgvector extension installed")
    else:
        print(f"✗ pgvector extension NOT found")
    
    conn.close()
except Exception as e:
    print(f"✗ PostgreSQL connection failed: {e}")
    exit(1)

# Test 2: Test vector DB creation
print("\n[Test 2] Vector DB Creation...")
try:
    from modules.shared.knowledge import create_knowledge_base
    
    test_kb = create_knowledge_base(table_name='test_accounting_kb')
    
    if test_kb:
        print(f"✓ Knowledge base created: {type(test_kb).__name__}")
        
        if hasattr(test_kb, 'vector_db') and test_kb.vector_db:
            print(f"✓ Vector DB configured: {type(test_kb.vector_db).__name__}")
            print(f"  Table name: {test_kb.vector_db.table_name if hasattr(test_kb.vector_db, 'table_name') else 'N/A'}")
        else:
            print(f"✗ Vector DB not configured in knowledge base")
            exit(1)
    else:
        print(f"✗ Knowledge base creation returned None")
        exit(1)
        
except Exception as e:
    print(f"✗ Vector DB creation failed: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

# Test 3: Load KB content into vector DB
print("\n[Test 3] Load KB Content into Vector DB...")
try:
    from agno.knowledge.reader.markdown_reader import MarkdownReader
    
    kb_path = "/app/modules/accounting_controller_module/Knowledge/Accounting_Standards.md"
    
    if os.path.exists(kb_path):
        print(f"✓ KB file exists: {kb_path}")
        
        test_kb.add_content(
            path=kb_path,
            reader=MarkdownReader(),
        )
        print(f"✓ KB content loaded into vector DB")
    else:
        print(f"✗ KB file not found: {kb_path}")
        exit(1)
        
except Exception as e:
    print(f"✗ Failed to load KB content: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

# Test 4: Search the vector DB
print("\n[Test 4] Search Vector DB...")
try:
    query = "anomaly detection indicators"
    print(f"  Query: '{query}'")
    
    results = test_kb.search(query)
    
    if results:
        print(f"✓ Search returned {len(results)} results")
        
        for i, result in enumerate(results[:3], 1):
            content_preview = result.content[:100] if hasattr(result, 'content') else str(result)[:100]
            print(f"  Result {i}: {content_preview}...")
            
        # Check if results contain expected content
        all_content = ' '.join([r.content for r in results if hasattr(r, 'content')])
        if 'anomaly' in all_content.lower() or 'detection' in all_content.lower():
            print(f"✓ Search results contain relevant KB content")
    else:
        print(f"⚠ Search returned no results")
        
except Exception as e:
    print(f"✗ Vector DB search failed: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

# Test 5: Import and check the actual accounting KB
print("\n[Test 5] Import Accounting Entry Validator Knowledge...")
try:
    from modules.accounting_controller_module.agents._knowledge import (
        accounting_entry_validator_knowledge,
        KNOWLEDGE_PATH
    )
    
    print(f"✓ Knowledge imported")
    print(f"  Path: {KNOWLEDGE_PATH}")
    print(f"  Exists: {os.path.exists(KNOWLEDGE_PATH)}")
    
    if accounting_entry_validator_knowledge:
        print(f"✓ Knowledge instance: {type(accounting_entry_validator_knowledge).__name__}")
        
        if hasattr(accounting_entry_validator_knowledge, 'vector_db'):
            if accounting_entry_validator_knowledge.vector_db:
                print(f"✓ Vector DB attached: {type(accounting_entry_validator_knowledge.vector_db).__name__}")
            else:
                print(f"✗ Vector DB is None")
                exit(1)
        else:
            print(f"✗ No vector_db attribute")
            exit(1)
    else:
        print(f"✗ Knowledge is None")
        exit(1)
        
except Exception as e:
    print(f"✗ Failed to import accounting knowledge: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

# Test 6: Test agent with vector DB
print("\n[Test 6] Query Agent with Vector DB...")
try:
    from modules.accounting_controller_module.agents.accounting_entry_validator import (
        Accounting_Entry_Validator
    )
    
    print(f"✓ Agent imported: {Accounting_Entry_Validator.name}")
    print(f"  Has knowledge: {Accounting_Entry_Validator.knowledge is not None}")
    print(f"  Search knowledge: {Accounting_Entry_Validator.search_knowledge}")
    
    if not Accounting_Entry_Validator.knowledge:
        print(f"✗ Agent has NO knowledge attached")
        exit(1)
    
    if not Accounting_Entry_Validator.search_knowledge:
        print(f"✗ Agent has search_knowledge=False")
        exit(1)
    
    question = "What are the anomaly detection indicators listed in the KB?"
    print(f"\n  Querying: '{question}'")
    
    response = Accounting_Entry_Validator.run(question, stream=False)
    
    print("\n" + "-" * 80)
    print("RESPONSE:")
    print("-" * 80)
    print(response.content)
    print("-" * 80)
    
    # Verify KB content
    response_lower = response.content.lower()
    indicators_found = []
    
    if 'significantly' in response_lower and ('above' in response_lower or 'below' in response_lower):
        indicators_found.append('significantly above/below average')
    if 'manual' in response_lower and 'journal' in response_lower:
        indicators_found.append('manual journal entries')
    if 'round' in response_lower:
        indicators_found.append('round-number transactions')
    
    print(f"\nIndicators found: {len(indicators_found)}/3")
    for ind in indicators_found:
        print(f"  ✓ {ind}")
    
    if len(indicators_found) >= 2:
        print("\n✓✓✓ TEST PASSED - Vector DB is working!")
        exit(0)
    else:
        print("\n✗✗✗ TEST FAILED - Vector DB not returning KB content")
        exit(1)
        
except Exception as e:
    print(f"✗ Agent query failed: {e}")
    import traceback
    traceback.print_exc()
    exit(1)
