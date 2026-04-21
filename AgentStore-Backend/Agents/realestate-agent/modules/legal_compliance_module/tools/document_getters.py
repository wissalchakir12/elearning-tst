"""
Document getters: read Markdown files from Documents/
Backend converts PDFs to .md and places them here for agent access
"""

import os
from pathlib import Path

MODULE_ROOT = Path(__file__).resolve().parent.parent
DOCUMENTS_DIR = MODULE_ROOT / "Documents"


def _read_doc(filename: str) -> dict:
    """Helper to read a document file from Documents/ directory."""
    path = DOCUMENTS_DIR / filename
    if not path.exists():
        return {"status": "missing", "content": None}
    return {"status": "found", "content": path.read_text(encoding="utf-8")}


def get_purchase_agreement() -> dict:
    """Retrieve the OCR'd purchase agreement document as Markdown, or mark missing."""
    return _read_doc("PurchaseAgreement.md")


def get_inspection_report() -> dict:
    """Retrieve the OCR'd inspection report document as Markdown, or mark missing."""
    return _read_doc("InspectionReport.md")


def get_lease_agreement() -> dict:
    """Retrieve the OCR'd lease agreement document as Markdown, or mark missing."""
    return _read_doc("LeaseAgreement.md")


def get_contract_document() -> dict:
    """Retrieve the OCR'd contract document as Markdown, or mark missing."""
    return _read_doc("ContractDocument.md")


def get_environmental_report() -> dict:
    """Retrieve the OCR'd environmental report document as Markdown, or mark missing."""
    return _read_doc("EnvironmentalReport.md")
