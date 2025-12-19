# Virtual Machine Infrastructure — `25RP18267-Patrick`

## Goals
- Deliver isolated Ubuntu VMs that mirror the exam requirement for Infrastructure setup.
- Include a bastion, application host, and database host for separation of concerns.

## Steps
1. **Provision hosts**
   - `app-node-25RP18267-Patrick`: 2 vCPU, 4GB RAM, disk 50GB, private network to `db-node`.
   - `db-node-25RP18267-Patrick`: 2 vCPU, 8GB RAM, disk 100GB, hard disk for MySQL.
   - Optional `monitor-node-25RP18267-Patrick` for observability tools.
2. **Networking**
   - Apply private bridge `br-25RP18267` connecting app and db nodes.
   - Bastion host with `ssh` access logs saved to `/var/log/ssh/25RP18267-Patrick-bastion.log`.
3. **Security**
   - Disable password authentication and root login.
   - Install and configure UFW logging with status written to `25RP18267-Patrick-ufw.log`.
4. **Tools**
   - Install Git, Docker, Kubernetes CLI, Ansible/Terraform, Node.js/Python, MySQL client.
   - Tag packages with `25RP18267-Patrick` in logs for evidence.

## Evidence Capture
- Save `virt-install` or Terraform command outputs to `evidence/25RP18267-Patrick-vm-setup.log`.
- Document `ip a` output for each host.
