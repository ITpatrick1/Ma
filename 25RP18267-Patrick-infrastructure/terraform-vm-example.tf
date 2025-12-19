# Terraform snippet to illustrate VM provisioning for 25RP18267-Patrick
provider "local" {
  # placeholder for cloud provider credentials
}

resource "null_resource" "vm_app" {
  triggers = {
    name = "app-node-25RP18267-Patrick"
  }
}

resource "null_resource" "vm_db" {
  triggers = {
    name = "db-node-25RP18267-Patrick"
  }
}
