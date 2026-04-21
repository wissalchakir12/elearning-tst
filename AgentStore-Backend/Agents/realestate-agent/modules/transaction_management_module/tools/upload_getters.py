"""
Read transaction documents from the module's Documents/ folder
User-uploaded files: PurchaseAgreement, PropertyDisclosure, InspectionReport (as .md after OCR)
"""

from pathlib import Path

MODULE_ROOT = Path(__file__).resolve().parent.parent
DOCUMENTS_DIR = MODULE_ROOT / "Documents"


def get_purchase_agreement() -> dict:
    """Retrieve the purchase agreement from Documents/PurchaseAgreement.md. Returns { status: 'found'|'missing', content }."""
    path = DOCUMENTS_DIR / "PurchaseAgreement.md"
    if not path.exists():
        return {"status": "missing", "content": None}
    return {"status": "found", "content": path.read_text(encoding="utf-8")}


def get_property_disclosure() -> dict:
    """Retrieve the property disclosure from Documents/PropertyDisclosure.md. Returns { status: 'found'|'missing', content }."""
    path = DOCUMENTS_DIR / "PropertyDisclosure.md"
    if not path.exists():
        return {"status": "missing", "content": None}
    return {"status": "found", "content": path.read_text(encoding="utf-8")}


def get_inspection_report() -> dict:
    """Retrieve the inspection report from Documents/InspectionReport.md. Returns { status: 'found'|'missing', content }."""
    path = DOCUMENTS_DIR / "InspectionReport.md"
    if not path.exists():
        return {"status": "missing", "content": None}
    return {"status": "found", "content": path.read_text(encoding="utf-8")}
