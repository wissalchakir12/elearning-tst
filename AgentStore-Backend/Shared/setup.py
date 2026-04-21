"""
Setup script for Agent Framework shared library
"""

from setuptools import setup, find_packages

with open("README.md", "r", encoding="utf-8") as fh:
    long_description = fh.read()

setup(
    name="agentframework",
    version="1.1.0",
    author="TalentPerformers",
    description="Shared framework for TalentPerformers agent microservices",
    long_description=long_description,
    long_description_content_type="text/markdown",
    packages=find_packages(),
    python_requires=">=3.9",
    install_requires=[
        "pika>=1.3.2",
        "boto3>=1.34.0",
        "agno>=2.5.0",
        "openai>=1.30.0",
    ],
    classifiers=[
        "Development Status :: 4 - Beta",
        "Intended Audience :: Developers",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
    ],
)
