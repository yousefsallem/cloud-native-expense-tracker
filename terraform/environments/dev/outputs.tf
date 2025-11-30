# Outputs for RDS connection information
# These outputs are stored in Terraform state (encrypted in S3)
# Use these to manually create the Kubernetes secret

output "rds_endpoint" {
  description = "RDS instance endpoint"
  value       = module.rds.endpoint
}

output "rds_address" {
  description = "RDS instance address (hostname)"
  value       = module.rds.address
}

output "rds_port" {
  description = "RDS instance port"
  value       = module.rds.port
}

output "rds_database_name" {
  description = "Name of the database"
  value       = module.rds.database_name
}

output "rds_username" {
  description = "Master username for the database"
  value       = module.rds.username
  sensitive   = true
}

output "rds_password" {
  description = "Master password for the database (sensitive)"
  value       = random_password.db_password.result
  sensitive   = true
}

output "database_url" {
  description = "Full MySQL connection URL"
  value       = "mysql+aiomysql://${module.rds.username}:${random_password.db_password.result}@${module.rds.address}:${module.rds.port}/${module.rds.database_name}"
  sensitive   = true
}

# Instructions for creating Kubernetes secret
output "secret_creation_instructions" {
  description = "Instructions for creating the Kubernetes secret"
  value = <<-EOT
    To create the database secret:
    
    1. Get the values from Terraform outputs:
       terraform output -raw rds_address
       terraform output -raw rds_password
       terraform output -raw database_url
    
    2. Create the secret file from template:
       cp k8s/secrets/database-secret-template.yaml k8s/secrets/database-secret.yaml
    
    3. Replace the base64 placeholders with:
       echo -n "$(terraform output -raw rds_address)" | base64
       echo -n "$(terraform output -raw rds_password)" | base64
       echo -n "$(terraform output -raw database_url)" | base64
    
    4. Seal the secret:
       kubeseal -f k8s/secrets/database-secret.yaml -w k8s/secrets/database-sealed-secret.yaml
    
    5. Apply the sealed secret:
       kubectl apply -f k8s/secrets/database-sealed-secret.yaml
    
    6. Delete the plaintext secret file:
       rm k8s/secrets/database-secret.yaml
  EOT
}
