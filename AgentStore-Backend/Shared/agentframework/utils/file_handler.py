"""
File Handler

Handles loading and processing of uploaded files from S3 or local filesystem.
Supports: .csv, .json, .pdf, .xlsx, .xls, .docx, .pptx, .txt, .md
"""

import io
import os
import json
import csv
import logging
from typing import Optional, Dict, Any

# Optional S3 support
try:
    import boto3
    S3_AVAILABLE = True
except ImportError:
    S3_AVAILABLE = False
    boto3 = None

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Text extraction helpers (inspired by multi-format extraction pattern)
# ---------------------------------------------------------------------------

def _extract_text_from_bytes(filename: str, content: bytes) -> str:
    """
    Extract readable text from file bytes based on extension.
    Supports: .pdf, .xlsx, .xls, .csv, .docx, .pptx, .txt, .md
    """
    name = (filename or "").lower()

    if name.endswith(".pdf"):
        return _extract_pdf(content)
    if name.endswith(".xlsx") or name.endswith(".xls"):
        return _extract_excel(content, name)
    if name.endswith(".csv"):
        return _extract_csv(content)
    if name.endswith(".docx"):
        return _extract_docx(content)
    if name.endswith(".pptx"):
        return _extract_pptx(content)
    if name.endswith((".doc", ".ppt")):
        return f"[{filename}: legacy .doc/.ppt format not supported — please save as .docx/.pptx]"
    # Plain text / markdown / unknown → try UTF-8
    return _extract_csv(content)


def _extract_csv(content: bytes) -> str:
    """Try multiple encodings for plain-text files (CSV, TXT, MD)."""
    for enc in ("utf-8", "utf-8-sig", "latin-1", "cp1252"):
        try:
            return content.decode(enc)
        except (UnicodeDecodeError, LookupError):
            continue
    return content.decode("utf-8", errors="replace")


def _extract_pdf(content: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError:
        return "[PDF: pypdf not installed — run: pip install pypdf]"
    reader = PdfReader(io.BytesIO(content))
    parts = []
    for page in reader.pages:
        try:
            t = page.extract_text()
            if t:
                parts.append(t)
        except Exception:
            pass
    return "\n\n".join(parts) if parts else "[PDF: no text could be extracted]"


def _extract_excel(content: bytes, name_lower: str) -> str:
    if name_lower.endswith(".xlsx"):
        try:
            import openpyxl
        except ImportError:
            return "[Excel: openpyxl not installed — run: pip install openpyxl]"
        wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True, data_only=True)
        parts = []
        for sheet in wb.worksheets:
            rows = []
            for row in sheet.iter_rows(values_only=True):
                row_str = "\t".join(str(c) if c is not None else "" for c in row)
                if row_str.strip():
                    rows.append(row_str)
            if rows:
                parts.append(f"--- Sheet: {sheet.title} ---\n" + "\n".join(rows))
        wb.close()
        return "\n\n".join(parts) if parts else "[Excel: all sheets empty]"

    if name_lower.endswith(".xls"):
        try:
            import xlrd
        except ImportError:
            return "[Excel: xlrd not installed — run: pip install xlrd]"
        wb = xlrd.open_workbook(file_contents=content)
        parts = []
        for i in range(wb.nsheets):
            sh = wb.sheet_by_index(i)
            rows = ["\t".join(str(sh.cell_value(r, c)) for c in range(sh.ncols))
                    for r in range(sh.nrows)]
            if rows:
                parts.append(f"--- Sheet: {sh.name} ---\n" + "\n".join(rows))
        return "\n\n".join(parts) if parts else "[Excel: all sheets empty]"

    return ""


def _extract_docx(content: bytes) -> str:
    try:
        from docx import Document
    except ImportError:
        return "[Word: python-docx not installed — run: pip install python-docx]"
    doc = Document(io.BytesIO(content))
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


def _extract_pptx(content: bytes) -> str:
    try:
        from pptx import Presentation
    except ImportError:
        return "[PowerPoint: python-pptx not installed — run: pip install python-pptx]"
    prs = Presentation(io.BytesIO(content))
    parts = []
    for i, slide in enumerate(prs.slides):
        texts = [shape.text for shape in slide.shapes
                 if hasattr(shape, "text") and shape.text.strip()]
        if texts:
            parts.append(f"--- Slide {i + 1} ---\n" + "\n".join(texts))
    return "\n\n".join(parts) if parts else "[PowerPoint: no text extracted]"


# ---------------------------------------------------------------------------
# FileHandler class
# ---------------------------------------------------------------------------

class FileHandler:
    """Handles file loading and processing from S3 or local filesystem."""

    _s3_client = None
    _bucket_name = None

    @classmethod
    def _get_s3_client(cls):
        if not S3_AVAILABLE:
            raise ImportError("boto3 not installed — S3 support unavailable")
        if cls._s3_client is None:
            cls._s3_client = boto3.client(
                's3',
                region_name=os.getenv('AWS_REGION', 'eu-north-1'),
                aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
                aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
            )
            cls._bucket_name = os.getenv('S3_BUCKET_NAME', 'talentperformers-ai-agent-files')
        return cls._s3_client

    @classmethod
    def _is_s3_path(cls, file_path: str) -> bool:
        """S3 keys don't start with '/' or '.'"""
        return bool(file_path and not file_path.startswith('/') and not file_path.startswith('.'))

    @staticmethod
    def resolve_path(file_path: str, base_dir: str = '/app') -> str:
        if not file_path:
            return ''
        if FileHandler._is_s3_path(file_path):
            return file_path
        if file_path.startswith('/'):
            return file_path
        return os.path.join(base_dir, file_path)

    # ------------------------------------------------------------------
    # Knowledge files (.md, .txt, .pdf) — return raw text for inline use
    # ------------------------------------------------------------------

    @classmethod
    def load_knowledge_file(cls, file_path: str) -> Optional[str]:
        """
        Load a knowledge file as plain text.
        Supports: .md, .txt, .pdf (and any plain-text format).
        """
        try:
            filename = file_path.split('/')[-1]

            if cls._is_s3_path(file_path):
                s3_client = cls._get_s3_client()
                response = s3_client.get_object(Bucket=cls._bucket_name, Key=file_path)
                raw = response['Body'].read()
                content = _extract_text_from_bytes(filename, raw)
                logger.info(f"✓ Loaded knowledge file from S3: {filename} ({len(content)} chars)")
                return content

            if not os.path.exists(file_path):
                logger.warning(f"Knowledge file not found: {file_path}")
                return None

            with open(file_path, 'rb') as f:
                raw = f.read()

            content = _extract_text_from_bytes(filename, raw)
            logger.info(f"✓ Loaded knowledge file: {filename} ({len(content)} chars)")
            return content

        except Exception as e:
            logger.error(f"Error loading knowledge file {file_path}: {e}")
            return None

    # ------------------------------------------------------------------
    # Data files (.csv, .json, .xlsx, .xls, .pdf, .docx, .pptx, .txt)
    # ------------------------------------------------------------------

    @classmethod
    def load_data_file(cls, file_path: str) -> Optional[Dict[str, Any]]:
        """
        Load and parse a data file.

        Returns a dict with keys:
          - type:    'json' | 'csv' | 'text'
          - data:    parsed content (list/dict for json/csv, str for text)
          - records: approximate record / row count
        """
        try:
            filename = file_path.split('/')[-1]
            name_lower = filename.lower()

            # ---- fetch raw bytes (S3 or local) ----
            if cls._is_s3_path(file_path):
                s3_client = cls._get_s3_client()
                response = s3_client.get_object(Bucket=cls._bucket_name, Key=file_path)
                raw = response['Body'].read()
            else:
                if not os.path.exists(file_path):
                    logger.warning(f"Data file not found: {file_path}")
                    return None
                with open(file_path, 'rb') as f:
                    raw = f.read()

            # ---- parse by type ----

            # JSON → structured list/dict
            if name_lower.endswith('.json'):
                data = json.loads(raw.decode('utf-8'))
                record_count = len(data) if isinstance(data, list) else 1
                logger.info(f"✓ Loaded JSON: {filename} ({record_count} records)")
                return {'type': 'json', 'data': data, 'records': record_count}

            # CSV → list of dicts
            if name_lower.endswith('.csv'):
                text = _extract_csv(raw)
                reader = csv.DictReader(io.StringIO(text))
                data = list(reader)
                logger.info(f"✓ Loaded CSV: {filename} ({len(data)} rows)")
                return {'type': 'csv', 'data': data, 'records': len(data)}

            # Excel → extracted text (tab-separated rows per sheet)
            if name_lower.endswith(('.xlsx', '.xls')):
                text = _extract_excel(raw, name_lower)
                lines = [l for l in text.splitlines() if l.strip() and not l.startswith('---')]
                logger.info(f"✓ Loaded Excel: {filename} ({len(lines)} rows)")
                return {'type': 'text', 'data': text, 'records': len(lines) or 1}

            # PDF → extracted text
            if name_lower.endswith('.pdf'):
                text = _extract_pdf(raw)
                logger.info(f"✓ Loaded PDF: {filename} ({len(text)} chars)")
                return {'type': 'text', 'data': text, 'records': 1}

            # Word → extracted text
            if name_lower.endswith('.docx'):
                text = _extract_docx(raw)
                logger.info(f"✓ Loaded DOCX: {filename} ({len(text)} chars)")
                return {'type': 'text', 'data': text, 'records': 1}

            # PowerPoint → extracted text
            if name_lower.endswith('.pptx'):
                text = _extract_pptx(raw)
                logger.info(f"✓ Loaded PPTX: {filename} ({len(text)} chars)")
                return {'type': 'text', 'data': text, 'records': 1}

            # Fallback: plain text / markdown
            text = _extract_csv(raw)
            logger.info(f"✓ Loaded text file: {filename} ({len(text)} chars)")
            return {'type': 'text', 'data': text, 'records': 1}

        except Exception as e:
            logger.error(f"Error loading data file {file_path}: {e}")
            return None

    @staticmethod
    def get_file_info(file_path: str) -> Dict[str, Any]:
        if not os.path.exists(file_path):
            return {'exists': False, 'path': file_path}
        stat = os.stat(file_path)
        return {
            'exists': True,
            'path': file_path,
            'size': stat.st_size,
            'filename': os.path.basename(file_path),
            'extension': os.path.splitext(file_path)[1],
        }


__all__ = ['FileHandler']
