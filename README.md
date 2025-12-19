# NJ MERCH SHOP COMPANY LTD — enhanced_retail_management_credit_intelligence_system_25rp18267-patrick

**Unique DevOps Identifier:** `25RP18267-Patrick`

This repository captures the design and artifacts for the Enhanced Retail Management & Credit Intelligence System described in the practical scenario. Every component references the identifier `25RP18267-Patrick` (directory names, namespaces, Docker images, CI workflows, and monitoring dashboards) so the solution stays uniquely tied to the student.

## DevOps Lifecycle Coverage

1. **Infrastructure Setup (Virtual Machines)**
   - Infrastructure guide lives in `25RP18267-Patrick-infrastructure` with a step-by-step VM provisioning and hardening checklist (Ubuntu on VirtualBox/KVM or cloud VMs).
   - Emphasis on bastion host, private networking, SSH keys, and PostgreSQL/MySQL service configuration for the retail platform.

2. **Version Control & Git Workflow**
   - Git workflow notes in `docs/technical_report.md` describe branching (feature/CI/CD/release) and pull request checks.
   - `25RP18267-Patrick-ci` contains sample GitHub Actions pipeline referencing repo name `25RP18267-Patrick`.

3. **Continuous Integration**
   - CI pipeline runs lint/tests, builds artifacts, and pushes Docker images tagged with `25rp18267-patrick/retail-app`.
   - Workflow keeps artifacts and status badges for submissions.

4. **Containerization & Image Management**
   - `25RP18267-Patrick-containers` houses the primary `Dockerfile` and supporting scripts for building the Node.js/FastAPI services.
   - Images are tagged `25rp18267-patrick/retail-pos:latest` and pushed to a registry such as Docker Hub or GitHub Container Registry.

5. **Deployment & Orchestration**
   - Kubernetes manifests live under `25RP18267-Patrick-deploy` using namespace `25rp18267-patrick`.
   - Includes Deployment/Service/Ingress for the API, `CronJob` for credit monitoring, and PersistentVolumeClaims for MySQL backups.

6. **Automation & Configuration Management**
   - `25RP18267-Patrick-automation` holds an Ansible playbook automating VM preparation, MySQL schema deployment, and service restarts.
   - Terraform snippets (commented) describe infrastructure as code for VMs, networks, and signed SSL cert generation.

7. **Monitoring & Reliability**
   - `25RP18267-Patrick-monitoring` contains Prometheus scrape configs, Alertmanager rules, and Grafana dashboard JSON with panels for overdue credits and sales KPIs.
   - Monitoring emphasizes uptime, alerts on failed credit jobs, and reliability best practices (daily backups, 30-day retention).

## Deliverables Checklist
- Technical Report (PDF) ➜ `docs/technical_report.md` (source for PDF export).
- Evidence Folder ➜ `evidence/README.md` outlines required screenshots/logs/config snapshots.
- Declaration of Originality ➜ Template also in `docs/declaration.md`.

## Next Steps for the Exam Practice (enhanced_retail_management_credit_intelligence_system_25rp18267-patrick)
Follow the guidance in `docs/practice_guide.md` for sequential implementation, evidence capture, and submission formatting. Every artifact must mention `25RP18267-Patrick` in filenames, namespaces, or metadata.

## Running the NJ Merch Retail API
1. Install dependencies: `npm install`
2. Initialize the SQLite schema: `npm run db:init`
3. Seed demo data: `npm run db:seed`
4. Lint the codebase: `npm run lint` (performs Node `--check` across the source files)
5. Build the distributable `dist/` tree: `npm run build`
6. Start the API: `npm start` or `npm run dev` for hot reload
7. Run quick health checks/tests: `npm test`
8. Verify the running service: `npm run health-check` (set `HEALTH_HOST`, `HEALTH_PORT`, or `HEALTH_TIMEOUT_MS` as needed to point to remote pods or containers)

Endpoints such as `/api/v1/sales`, `/api/v1/credits`, `/api/v1/reports/sales`, and `/cron/overdue` are ready to use so you can validate the system before wiring your full stack. The Kubernetes CronJob runs `node dist/cron/checkOverdueCredits.js` to detect overdue credits, so building the `dist/` tree is required before a rollout.
