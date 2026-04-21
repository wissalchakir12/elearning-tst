-- Create all databases for the agent platform
CREATE DATABASE finance_db;
CREATE DATABASE healthcare_db;
CREATE DATABASE marketing_db;
CREATE DATABASE software_db;
CREATE DATABASE realestate_db;
CREATE DATABASE education_db;
CREATE DATABASE lms_talent_performer;
CREATE DATABASE hr_db;
CREATE DATABASE model_db;

-- Connect to each database and enable pgvector extension
\c finance_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c healthcare_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c marketing_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c software_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c realestate_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c education_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c lms_talent_performer;
-- No pgvector required for LMS transactional schema

\c hr_db;
CREATE EXTENSION IF NOT EXISTS vector;

\c model_db;
CREATE EXTENSION IF NOT EXISTS vector;
