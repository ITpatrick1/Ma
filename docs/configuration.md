# Configuration & DevOps Runbook — `25RP18267-Patrick`

Use this runbook to configure environments, execute automation, and produce evidence for every DevOps stage. All commands include the unique identifier where relevant.

## Environment Variables
Populate `.env` on the application host using `.env.example` as the source of truth. Ensure these variables are validated before service start:
- `DEVOPS_IDENTIFIER=25RP18267-Patrick`
- Database connection settings (`DB_HOST`, `DB_USER`, etc.) matching Kubernetes Services in namespace `25rp18267-patrick`.
- Observability endpoints (`PROMETHEUS_PUSHGATEWAY`, `ALERT_MANAGER_URL`).
- Security secrets (`JWT_SECRET`, `DB_PASSWORD`) stored securely (Vault or Ansible vault).

## CI/CD & Container Commands
1. **CI Pipeline (GitHub Actions)**: monitored via `25RP18267-Patrick-ci/ci-pipeline.yaml`. Output artifact log `25RP18267-Patrick-ci-log` stored after every run.
2. **Build & Tag Docker Image**
   ```bash
   docker build -t 25rp18267-patrick/retail-pos:dev -f 25RP18267-Patrick-containers/Dockerfile .
   docker tag 25rp18267-patrick/retail-pos:dev 25rp18267-patrick/retail-pos:$(date +%Y%m%d%H%M)
   docker push 25rp18267-patrick/retail-pos:dev
   ```
3. **CI Evidence**: Save command outputs to `evidence/25RP18267-Patrick-docker-build.log` and `evidence/25RP18267-Patrick-ci-run.log`.

## Automation & Configuration Management
- Run Ansible playbook located at `25RP18267-Patrick-automation/ansible/site.yml` from the control node:
  ```bash
  cd 25RP18267-Patrick-automation/ansible
  ansible-playbook -i inventory.ini site.yml --extra-vars "devops_id=25RP18267-Patrick"
  ```
- Capture output in `evidence/25RP18267-Patrick-ansible.log` along with the `automation.log` file created on each host.
- Terraform snippet `25RP18267-Patrick-infrastructure/terraform-vm-example.tf` is for illustration; document outputs in `evidence/25RP18267-Patrick-terraform.log` if executed.

## Deployment Verification
- Apply Kubernetes manifests in namespace `25rp18267-patrick`:
  ```bash
  kubectl apply -f 25RP18267-Patrick-deploy/k8s.yaml
  kubectl get all -n 25rp18267-patrick
  ```
- Save `kubectl` output to `evidence/25RP18267-Patrick-k8s-deploy.log`.
- Confirm CronJob `overdue-credit-monitor` runs and writes logs (see `evidence/25RP18267-Patrick-cron.log`).

## Monitoring & Reliability Checks
- Prometheus config (`25RP18267-Patrick-monitoring/prometheus.yml`) includes `devops_id` label; restart service and capture logs in `evidence/25RP18267-Patrick-prometheus.log`.
- Alert rules file (`alert-rules.yml`) fires when overdue credits exceed 5; record sample alert delivered by Alertmanager to `evidence/25RP18267-Patrick-alert.log`.
- Grafana dashboard JSON stored under `25RP18267-Patrick-monitoring/dashboard.json`; export or screenshot to `evidence/25RP18267-Patrick-grafana.png`.

## Backup & Reliability
- Schedule `mysqldump` backup script with tag `25RP18267-Patrick-backup` and retention of 30 days. Log output to `evidence/25RP18267-Patrick-backup.log`.
- Document recovery steps referencing the unique identifier (e.g., `restore_ret_db_25RP18267-Patrick.sh`).

## Logging & Audit Traceability
- Application logs should include `identifier` in every entry (e.g., `[25RP18267-Patrick] POST /api/v1/sales`).
- Store offline payment approvals with `approved_by`, `approval_date`, and `trace_id` to match audit samples.
- Evidence folder should include textual receipts of each stage with file names like `25RP18267-Patrick-monitoring-dashboard.png`.

## Running the Retail API Locally
- After installing dependencies via `npm install`, initialize the SQLite schema with `npm run db:init` (it creates `data/retail.db`).
- Seed the demo data using `npm run db:seed` so sales, customers, and inventory exist for validation.
- Launch the API with `npm start` or `npm run dev` for hot reloading via `nodemon`.
- Use `npm test` as a quick sanity check; it verifies users and products exist.
- While the service runs, access `/health`, `/api/v1/products/stock`, and `/api/v1/reports/sales` to see live, traceable responses that include `25RP18267-Patrick`.
