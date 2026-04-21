import os
import sys

sys.path.insert(0, '/app')
sys.path.insert(0, '/app/shared')

# OPENAI_API_KEY must be set in the environment before running this script
os.environ['USE_VECTOR_DB'] = 'true'

print("=" * 60)
print("KB Direct Test — Accounting Entry Validator")
print("=" * 60)

from modules.accounting_controller_module.agents.accounting_entry_validator import (
    Accounting_Entry_Validator,
    accounting_entry_validator_knowledge,
)

print(f"Agent       : {Accounting_Entry_Validator.name}")
print(f"Has KB      : {Accounting_Entry_Validator.knowledge is not None}")
print(f"Search KB   : {Accounting_Entry_Validator.search_knowledge}")

kb = accounting_entry_validator_knowledge
if kb and hasattr(kb, 'vector_db') and kb.vector_db:
    print(f"Vector DB   : {type(kb.vector_db).__name__} / table: {getattr(kb.vector_db, 'table_name', '?')}")
else:
    print("Vector DB   : NOT configured")

print()
print("Question: What are the anomaly detection indicators listed in the KB?")
print("-" * 60)

result = Accounting_Entry_Validator.run(
    "What are the anomaly detection indicators listed in the KB?",
    stream=False
)

content = result.content if hasattr(result, 'content') else str(result)
print(content)
print("=" * 60)
