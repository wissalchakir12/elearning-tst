#!/usr/bin/env python3
"""
Direct test: does the ALM Liquidity Assessor actually use the KB?
"""
import os
import sys

sys.path.insert(0, '/app')
sys.path.insert(0, '/app/shared')

os.environ['USE_VECTOR_DB'] = 'true'
os.environ['PGVECTOR_DB_URL'] = 'postgresql+psycopg2://admin:admin123@postgres:5432/finance_db'

print("=" * 70)
print("ALM KB Direct Test — Liquidity Interest Rate Risk Assessor")
print("=" * 70)

from modules.alm_module.agents.liquidity_assessor import (
    Liquidity_Interest_Rate_Risk_Assessor,
    liquidity_assessor_knowledge,
)

# --- 1. KB diagnostics ---
kb = liquidity_assessor_knowledge
print(f"\nKB configured   : {kb is not None}")
if kb:
    has_vdb = hasattr(kb, 'vector_db') and kb.vector_db is not None
    print(f"Vector DB       : {type(kb.vector_db).__name__ if has_vdb else 'NONE'}")
    if has_vdb:
        print(f"Table name      : {getattr(kb.vector_db, 'table_name', '?')}")
    print(f"search_knowledge: {getattr(Liquidity_Interest_Rate_Risk_Assessor, 'search_knowledge', '?')}")

# --- 2. Manual KB search test ---
print("\n--- Manual KB search (bypassing agent) ---")
if kb and hasattr(kb, 'search'):
    try:
        results = kb.search("LCR NSFR liquidity coverage ratio", num_documents=3)
        if results:
            print(f"Found {len(results)} KB result(s):")
            for r in results:
                content = getattr(r, 'content', str(r))
                print(f"  • {content[:180]}")
        else:
            print("  ⚠ KB search returned 0 results")
    except Exception as e:
        print(f"  ✗ KB search error: {e}")

# --- 3. Agent run test ---
print("\n--- Agent run test ---")
question = (
    "According to the knowledge base, what are the key liquidity coverage ratio (LCR) "
    "requirements and how should liquidity gaps be calculated?"
)
print(f"Question: {question}")
print("-" * 70)

try:
    result = Liquidity_Interest_Rate_Risk_Assessor.run(question, stream=False)
    content = result.content if hasattr(result, 'content') else str(result)
    print(content[:1500])
    print("\n" + "=" * 70)
    # Heuristic: KB was used if response mentions specific KB terms
    kb_terms = ['lcr', 'nsfr', 'liquidity coverage', 'hqla', 'net stable', 'time bucket', 'maturity']
    found = [t for t in kb_terms if t.lower() in content.lower()]
    if found:
        print(f"\n✅ KB USED — response contains KB-specific terms: {found}")
    else:
        print("\n⚠ KB terms NOT found — agent may not have used the KB")
except Exception as e:
    print(f"\n✗ Agent run error: {e}")
