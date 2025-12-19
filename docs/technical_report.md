# Technical Report — NJ MERCH SHOP COMPANY LTD

**Prepared by:** IT Patrick (System Designer)  
**DevOps Identifier:** `25RP18267-Patrick`  
**Date:** December 19, 2025

## 1. Introduction & Objectives
The DevOps workflow aims to support the Enhanced Retail Management & Credit Intelligence System by covering:
- Infrastructure provisioning on isolated virtual machines.
- Git-based collaboration with enforced branching strategies.
- Automated CI/CD pipelines for quality gates and artifact delivery.
- Containerization, orchestration, and configuration management.
- Monitoring, alerting, and reliability practices with documented evidence.

## 2. Technologies
- **Application Stack**: Node.js (Express) or Python (FastAPI) with MySQL, as specified.
- **Container Runtime**: Docker with repositories named `25rp18267-patrick/retail-pos`.
- **Orchestration**: Kubernetes (namespace `25rp18267-patrick`).
- **CI/CD**: GitHub Actions or GitLab CI referencing the unique identifier in job names.
- **Automation**: Ansible for host configuration plus Terraform snippets for VM definitions.
- **Monitoring**: Prometheus, Grafana, Alertmanager for KPIs, and Loki-style logs.

## 3. Implementation Highlights per DevOps Stage
### Infrastructure Setup
- Deploy Linux VMs (Ubuntu 24.04 LTS) via Hypervisor or cloud (Azure, GCP).
- Each host receives `nj-merch` tag and is reachable via bastion host.
- SSH keys managed via Ansible and `/etc/ssh/sshd_config` tuned for security.

### Version Control
- Git workflow: `main` (protected), `develop`, `feature/*`, `release/*`.
- Pre-commit hooks enforce formatting, `npm test`/`pytest`, and schema validation.

### CI/CD
- `ci/pipeline.yaml` runs on push to `main` or merge requests.
- Jobs: install dependencies, run tests, publish coverage, build Docker image `25rp18267-patrick/retail-pos:$(GitSHA)`.
- Artifacts stored for reference and evidence logs captured for submission.

### Containerization
- `Dockerfile` defines multi-stage build for production with linting.
- Container image includes environment variables for MySQL, Redis, and SMTP (specified in `.env.example`).
- Developer instructions describe building/pushing with `docker buildx build --push`.

### Deployment & Orchestration
- Kubernetes manifests include Deployments, Services, ConfigMaps, and CronJobs for overdue alerts.
- Namespace `25rp18267-patrick` isolates the retail application.
- Helm charts can be drafted for reproducibility and parameterized at runtime.

### Automation
- Ansible playbook ensures consistent VM state, deploys MySQL schema, and seeds sample data.
- SSH key rotation tasks and backup scripts keyed to `25RP18267-Patrick` for logging.
- Terraform snippet ensures infrastructure is described in code and can be audited.

### Monitoring & Reliability
- Prometheus rules detect high overdue counts or failed credit reconciliation jobs.
- Alertmanager notifies via Slack/email with tags `25RP18267-Patrick-Alert`.
- Grafana dashboard includes KPI tiles and tables for overdue credits, sales, and stock levels.
- Reliability includes nightly backups, backup verification logs, and disaster recovery steps.

## 4. Challenges & Lessons Learned
- Coordinating multiple stages requires consistent naming; the unique identifier prevents overlap.
- Automating offline approval logs involves aligning database triggers with service workflows.
- Observability requires both metrics and logs; structured naming ensures alerts map back to the assessment.

## 5. Evidence & Submission Strategy
- Capture screenshots/logs of each pipeline run, Kubernetes rollout, and monitoring dashboard.
- Bundle evidence under `evidence/` with descriptive files (e.g., `evidence/ci-github-actions.log`).
- Generate PDF from this report for submission, referencing directories where assets live.
