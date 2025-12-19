# API Specification & Data Flow — `25RP18267-Patrick`

This document defines the RESTful interface and high-level data flow for the Enhanced Retail Management & Credit Intelligence System. Every endpoint, service, and integration point includes the unique identifier to ensure it is traceable across DevOps artifacts.

## 1. API Boundary Overview
| Service | Purpose | Base Path | Identifier Tag |
| --- | --- | --- | --- |
| Retail API | POS, credits, purchases, reporting | `/api/v1` | `25RP18267-Patrick` |
| Monitoring Job | Overdue credit scanner | `/cron/overdue` | `25RP18267-Patrick` |

All responses return a JSON body with a `trace_id` prefixed with `25RP18267-Patrick` for observability.

## 2. Authentication
- Tokens issued via `/auth/login` (JWT) or API key stored in `DEVOPS_IDENTIFIER` env var.
- Role-based middleware ensures `manager` vs `staff` access.

## 3. Core Endpoints
### 3.1 Sales & POS
- **POST /api/v1/sales**
  - Creates a sale (cash or credit).
  - Body: `user_id`, `items[{ product_id, quantity, price }]`, `customer_id`, `payment_method`, `credit_due_date`.
  - Response includes sale_id and `trace_id: "25RP18267-Patrick-XXXX"`.
  - Triggers stock decrement and credit record creation if `payment_method === 'credit'`.

- **GET /api/v1/sales/{sale_id}**
  - Retrieves sale detail with line items.
  - Managers can view audit log containing `trace_id`.

### 3.2 Credit Management
- **GET /api/v1/credits?status=active,overdue**
  - Lists credit records with due dates and statuses.
  - Query param `alert=true` will flag entries for Prometheus gauge `retail_overdue_credits_total{devops_id="25RP18267-Patrick"}`.

- **POST /api/v1/credits/{credit_id}/approve**
  - Manager-only endpoint that sets `status=approved`, logs approver ID, and emits event `credit.approved.25RP18267-Patrick`.
  - Creates `credit_approval_logs` entry with remarks.

- **POST /api/v1/credits/{credit_id}/notify**
  - Optional SMS reminder (gateway pluggable) and increments `notification_count` (audited with `identifier`).

### 3.3 Purchases & Inventory
- **POST /api/v1/purchases**
  - Body: `product_id`, `quantity`, `total_cost`, `supplier_name`, `purchase_date`.
  - Updates `stock_quantity` (increments) and records `trace_id` in `purchases` table comment.

- **GET /api/v1/products/stock**
  - Returns stock levels plus low-stock indicator.

### 3.4 Reporting
- **GET /api/v1/reports/sales?interval=day/week/month/year**
  - Runs aggregated query (see `docs/database_schema.md`) and includes `identifier` tag.

- **GET /api/v1/reports/overdue-credits**
  - Returns same data as database query #5.

## 4. Data Flow Narrative
1. **User Action**: Cashier hits `/sales` to record transaction. The API writes to `sales` and `sale_items`, pushes update to `products.stock_quantity`, and optionally creates a credit record with due date = `date_issued + 3 days`.
2. **Automation**: Cron job `node dist/cron/checkOverdueCredits.js` (running as Kubernetes CronJob) queries `credit_records` for status `active` with due_date < now. On detection, it emits metrics `retail_overdue_credits_total`, sends notification to Alertmanager, and updates status to `overdue`.
3. **Manager Workflow**: Manager reviews `/credits` and approves offline payment via `/credits/{id}/approve`. Approval writes to `credit_approval_logs`, triggers Prometheus logging (via pushgateway or exported gauge `retail_pending_credit_approvals_total`), and notifies staff via Slack/Email.
4. **Monitoring**: Prometheus scrapes `/metrics` and the CronJob, the `OverdueCreditThreshold` alert fires if overdue credits > 5 for 5 minutes, labeled `devops_id: 25RP18267-Patrick`. Alertmanager routes to Slack/email, while Grafana panel `NJ Merch KPI - 25RP18267-Patrick` visualizes the trends.

## 5. Security & Reliability Hooks
- TLS enforced via Kubernetes Ingress (with cert naming `25RP18267-Patrick-retail-cert`).
- API enforces rate limiting per `DEVOPS_IDENTIFIER` (5 requests/sec) and logs every request to Loki with `identifier` tag.
- Observability tracer ensures each request has `trace_id` value inserted into log lines and exported as `trace_id:25RP18267-Patrick-<uuid>`.

## 6. Automation & CI Integration Notes
- CI job `build-and-test` (see `25RP18267-Patrick-ci/ci-pipeline.yaml`) runs tests before building the Docker image `25rp18267-patrick/retail-pos:${{ github.sha }}`.
- Docker image exposes `/metrics` and is instrumented for Prometheus (via `NODE_ENV=production` and `DEVOPS_IDENTIFIER=25RP18267-Patrick`).
- Kubernetes manifests (namespace `25rp18267-patrick`) mount ConfigMaps/Secrets aligned with `.env.example` variables.

## 7. Evidence Hooks
- Every API request recorded in `/var/log/retail-api/25RP18267-Patrick-access.log` and rotated daily.
- Sample Postman collection stored under `evidence/25RP18267-Patrick-postman-collection.json` capturing the endpoints above.
- Cron job logs saved to `evidence/25RP18267-Patrick-cron.log` showing overdue alerts and approvals.