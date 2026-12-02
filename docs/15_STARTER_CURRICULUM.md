# 15 — Starter Curriculum: Data Engineering with GCP

## 1. Purpose

Seed Skillora with one useful example journey: transition from a software/operations-support background into practical Data Engineering, using GCP as the primary cloud platform. This is starter content, not a hard-coded product workflow.

## 2. Learner context

- Around five years of software/operations-support experience.
- Existing exposure to SQL, Python, GCP, monitoring, and CI/CD.
- Familiarity with BigQuery, Cloud Storage, Cloud Monitoring, and Cloud Logging.
- Basic Linux and Terraform knowledge.
- Newer to formal Data Engineering architecture, orchestration, data modeling, and distributed processing.

The user can edit this context and the journey structure.

## 3. Suggested journey outcomes

By the end, the learner should be able to:
- Write and optimize analytical SQL.
- Build reliable Python ingestion and transformation scripts.
- Design dimensional models and implement SCD patterns.
- Build batch ETL/ELT pipelines and incremental loads.
- Orchestrate dependencies, retries, and backfills with Airflow concepts.
- Explain Spark execution, partitioning, shuffles, skew, and common failures.
- Build a GCP data pipeline using Cloud Storage and BigQuery, with awareness of Composer and Dataproc.
- Apply testing, CI/CD, Terraform fundamentals, monitoring, logging, and cost-aware design.
- Present an end-to-end portfolio project and explain its design trade-offs.

## 4. Suggested 16-week sequence

| Weeks | Course / stage | Main topics | Practical checkpoint |
|---|---|---|---|
| 1–3 | Advanced SQL | Joins, CTEs, NULLs, window functions, execution plans, BigQuery partitioning and clustering | Optimize an analytical query and explain the improvement |
| 4–5 | Python for Data Engineering | Files, CSV/JSON, APIs, pagination, exceptions, logging, configuration, pytest | Build a resilient API-to-storage ingestion script |
| 6–7 | Data Modeling | OLTP/OLAP, fact/dimension, star/snowflake, grain, SCD 1/2 | Model an e-commerce warehouse and preserve customer history |
| 8–10 | ETL/ELT and Orchestration | Batch/incremental loads, validation, idempotency, Airflow DAGs, retries, backfills | Build an orchestrated multi-step ingestion pipeline |
| 11–13 | Apache Spark | Driver/executor, jobs/stages/tasks, lazy evaluation, partitions, shuffle, skew, memory troubleshooting | Transform a dataset with PySpark and document an optimization |
| 14 | GCP Data Engineering | Cloud Storage, BigQuery, Composer, Dataproc, IAM, Logging, Monitoring | Deploy a small controlled GCP workload and clean up resources |
| 15 | DataOps | Git, tests, CI/CD, environment configuration, Terraform basics | Add CI checks and provision a basic cloud resource |
| 16 | Reliability and capstone review | Observability, alerting, recovery, cost, security, architecture explanation | Demonstrate and document the end-to-end pipeline |

The 16-week duration is a suggested planning baseline. Skillora must let the user alter dates, weekly effort, sequence, and course content.

## 5. Capstone: E-commerce data warehouse pipeline

### Suggested architecture

```text
Public API / CSV / JSON source
          |
Python ingestion and validation
          |
Google Cloud Storage — raw layer
          |
Transform and quality checks (SQL / PySpark)
          |
BigQuery — staging layer
          |
BigQuery — curated dimensional model
          |
Airflow / Cloud Composer orchestration
          |
Cloud Logging, Monitoring, alerts, and cost review
```

### Required capabilities

**Ingestion**
- Read a public API and flat-file source.
- Handle pagination, transient errors, and basic rate limits.
- Store raw inputs in Cloud Storage.
- Retain source metadata and ingestion timestamps.

**Processing and quality**
- Validate schema, required fields, types, and key constraints.
- Handle duplicates and invalid rows.
- Apply repeatable transformations.
- Demonstrate incremental processing and idempotency.
- Use PySpark for a suitable larger transformation exercise.

**Warehouse**
- Create customer, product, and date dimensions.
- Create order or sales fact tables.
- Define table grain and keys.
- Implement SCD Type 1 and Type 2 examples.
- Apply BigQuery partitioning/clustering where appropriate.

**Orchestration and reliability**
- Build a DAG with clear dependencies.
- Configure retries, timeouts, and failure handling.
- Demonstrate safe reruns and backfill considerations.
- Record failed rows and pipeline execution metadata.

**DataOps and observability**
- Store code in Git.
- Add automated tests and a CI pipeline.
- Use environment-based configuration.
- Provision at least one resource using Terraform where practical.
- Create logs, metrics, and alerts.
- Document cost and cleanup steps.

### Portfolio deliverables

1. README with business context and setup steps.
2. Architecture diagram.
3. Python ingestion code.
4. SQL transformation scripts.
5. PySpark jobs/notebooks or scripts.
6. Airflow DAGs.
7. Dimensional model diagram.
8. Automated tests and CI configuration.
9. Deployment and cleanup instructions.
10. Troubleshooting notes and design decisions.
11. Evidence of a successful run and one intentionally tested failure/recovery scenario.

## 6. Resource sourcing rules

For each lesson, attach:
- One primary explanation appropriate to the learner's level.
- Official documentation.
- One hands-on lab or practical exercise.
- Independent practice questions.
- Optional interview/application questions.

Prefer official Google Cloud, Apache, Python, and database documentation for authoritative details. Record the exact resource URL, access type, difficulty, and last-verified date. Verify current links and product guidance when the seed curriculum is implemented; do not present undated links as guaranteed latest.

## 7. Completion standard

A course is not complete merely because all videos were opened. Significant lessons should require practical tasks, evidence, or an assessment. Capstone completion should require a working demonstration, documentation, and a design explanation covering reliability, performance, security, and cost trade-offs.
