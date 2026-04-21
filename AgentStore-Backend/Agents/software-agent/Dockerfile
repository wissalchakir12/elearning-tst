FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Create shared directory (will be mounted at runtime)
RUN mkdir -p /app/shared

# Install PyTorch CPU-only (lightweight, no CUDA) - MUST be first
RUN pip install --no-cache-dir \
    torch==2.5.1 \
    --index-url https://download.pytorch.org/whl/cpu

# Install shared dependencies (boto3, pika, agno, openai, sqlalchemy, pgvector, requests)
RUN pip install --no-cache-dir \
    boto3>=1.34.0 \
    pika>=1.3.2 \
    agno>=2.5.0 \
    openai>=1.30.0 \
    sqlalchemy>=2.0.0 \
    psycopg2-binary>=2.9.0 \
    pgvector>=0.2.0 \
    requests>=2.31.0

# Copy and install service-specific dependencies (skip -e /app/shared line)
COPY requirements.txt .
RUN grep -v "^-e /app/shared" requirements.txt > requirements-docker.txt && \
    pip install --no-cache-dir -r requirements-docker.txt

# Copy application code
COPY . .

# Create non-root user
RUN useradd -m -u 1000 agentuser && \
    chown -R agentuser:agentuser /app

USER agentuser

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD python -c "import pika; conn = pika.BlockingConnection(pika.URLParameters('${RABBITMQ_URL}')); conn.close()"

CMD ["python", "-u", "main.py"]
