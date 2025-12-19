# Practice Instructions for the NJ MERCH SHOP DevOps Assessment

This guide walks through a submission-ready workflow with proof points for each stage. Keep the `25RP18267-Patrick` identifier in every artifact and command as evidence of uniqueness.

## Step 0: Prep the Virtual Machines (Infrastructure)
1. Choose a virtualization platform (VirtualBox, KVM, VMware, or cloud VM) and name the project `NJ-Merch-25RP18267-Patrick`.
2. Spin up at least two VMs:
   - `app-node-25RP18267-Patrick` (application runtime).
   - `db-node-25RP18267-Patrick` (MySQL 8.0+).
3. Harden images with firewall rules, disable root SSH, and install Ansible/Terraform for automation commands stored under `25RP18267-Patrick-infrastructure/vm-setup.md`.
4. Document IPs, SSH commands, and the provisioning script output for insertion into the evidence folder.

## Step 1: Establish Version Control & Git Workflow
- Initialize Git, add remote (e.g., `git remote add origin git@github.com:your-org/25RP18267-Patrick-retail.git`).
- Create `main`, `develop`, and `feature/credit-engine` branches.
- Add `.gitignore`, README, and commit with message `feat: bootstrap NJ merch devops layout`.
- Record commands + outputs for the evidence log.

## Step 2: Continuous Integration
- Use sample GitHub Actions workflow at `25RP18267-Patrick-ci/ci-pipeline.yaml`.
- Workflow stages:
  1. `checkout`
  2. `setup-node` or `python`
  3. `lint`
  4. `test`
  5. `build` (Docker image tagged `25rp18267-patrick/retail-pos:${{ github.sha }}`)
  6. `push` (optional in practice with credentials stored safely).
- Execute pipeline, capture screenshot/output, add to `evidence/ci-run.png`.

## Step 3: Containerization and Image Management
- Build Docker image:
  ```bash
  docker build -t 25rp18267-patrick/retail-pos:dev -f 25RP18267-Patrick-containers/Dockerfile .
  ```
- Push to registry or save as tarball `retail-pos-dev.tar` stored in `evidence/`.
- Document `docker inspect` output and image digests referencing identifier.

## Step 4: Deployment & Orchestration
- Create Kubernetes namespace `25rp18267-patrick` and apply manifests in `25RP18267-Patrick-deploy/k8s`.
- Deploy resources: API, MYSQL StatefulSet, CronJob for overdue detection, ServiceAccount named `25rp18267-patrick-controller`.
- Validate with `kubectl get all -n 25rp18267-patrick` and include output in `evidence/k8s-deploy.log`.

## Step 5: Automation & Configuration Management
- Run Ansible playbook `25RP18267-Patrick-automation/ansible/site.yml` to configure VM hosts, deploy schema, and rotate secrets.
- Ensure playbook references `25RP18267-Patrick` in hosts and tags.
- Generate logs/screen recordings of execution for evidence.

## Step 6: Monitoring & Reliability
- Configure Prometheus with scrape jobs for the API and MySQL exporter (config located in `25RP18267-Patrick-monitoring/prometheus.yml`).
- Apply Grafana dashboard `25RP18267-Patrick-monitoring/dashboard.json` capturing KPIs like overdue credits, sales, and processors.
- Set alert rule `OverdueCreditThreshold` to fire when overdue count exceeds 5; label it `alertname: OverdueCreditThreshold-25RP18267-Patrick`.
- Snapshot dashboards/logs and store under `evidence/monitoring/`.

## Documentation & Evidence Assembly
- Export `docs/technical_report.md` to PDF for submission.
- `evidence/README.md` lists captured files (screenshots, logs, manifest outputs).
- Sign the declaration at `docs/declaration.md` before submission.

## Final Tips
- Keep the unique identifier visible in repo name, Docker tags, Kubernetes namespace, pipeline names, and monitoring alerts.
- Validate every stage (infra, CI, deployment, monitoring) with at least one screenshot or command output stored in `evidence/`.
- Compile everything into a zipped folder for Moodle submission before the deadline of 20th December 2025 23:00.
