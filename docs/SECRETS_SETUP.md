# Secrets Management Setup Guide

This guide explains how to set up and manage secrets using Sealed Secrets for the Cloud-Native Expense Tracker.

## Overview

We use [Sealed Secrets](https://github.com/bitnami-labs/sealed-secrets) to encrypt Kubernetes secrets so they can be safely stored in Git. The Sealed Secrets controller runs in your cluster and decrypts sealed secrets into regular Kubernetes secrets.

## Prerequisites

- Kubernetes cluster (EKS) running
- `kubectl` configured to access your cluster
- `kubeseal` CLI installed

## Installing kubeseal CLI

### macOS
```bash
brew install kubeseal
```

### Linux
```bash
wget https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.24.0/kubeseal-0.24.0-linux-amd64.tar.gz
tar -xvzf kubeseal-0.24.0-linux-amd64.tar.gz
sudo install -m 755 kubeseal /usr/local/bin/kubeseal
```

## Setup Steps

### 1. Install Sealed Secrets Controller

```bash
kubectl apply -f k8s/secrets/sealed-secrets-setup.yaml
```

Verify the controller is running:
```bash
kubectl get pods -n kube-system -l name=sealed-secrets-controller
```

### 2. Get Database Credentials from Terraform

After deploying infrastructure with Terraform:

```bash
cd terraform/environments/dev
terraform output -raw rds_address
terraform output -raw rds_password
terraform output -raw database_url
```

### 3. Create Database Secret

Copy the template:
```bash
cp k8s/secrets/database-secret-template.yaml k8s/secrets/database-secret.yaml
```

Encode your values:
```bash
# Encode each value
echo -n "your-rds-endpoint.rds.amazonaws.com" | base64
echo -n "your-password" | base64
echo -n "mysql+aiomysql://admin:password@host:3306/expense_tracker" | base64
```

Update `k8s/secrets/database-secret.yaml` with the encoded values.

### 4. Seal the Secret

```bash
kubeseal -f k8s/secrets/database-secret.yaml \
  -w k8s/secrets/database-sealed-secret.yaml \
  --controller-namespace kube-system \
  --controller-name sealed-secrets-controller
```

### 5. Apply the Sealed Secret

```bash
kubectl apply -f k8s/secrets/database-sealed-secret.yaml
```

Verify the secret was created:
```bash
kubectl get secret database-credentials -n expense
```

### 6. Clean Up Plaintext Secret

**IMPORTANT**: Never commit plaintext secrets to Git!

```bash
rm k8s/secrets/database-secret.yaml
```

Only commit the sealed secret:
```bash
git add k8s/secrets/database-sealed-secret.yaml
git commit -m "Add database sealed secret"
```

## Rotating Secrets

To rotate a secret:

1. Create a new plaintext secret file
2. Seal it with `kubeseal`
3. Apply the new sealed secret (it will update the existing secret)
4. Delete the plaintext file
5. Restart pods to pick up the new secret:
   ```bash
   kubectl rollout restart deployment/backend -n expense
   ```

## Accessing Secrets in Pods

Secrets are automatically injected as environment variables in the deployment. See `helm/templates/deployment.yaml` for the configuration.

## Troubleshooting

### Secret not decrypting
Check the Sealed Secrets controller logs:
```bash
kubectl logs -n kube-system -l name=sealed-secrets-controller
```

### Wrong cluster
Sealed secrets are encrypted for a specific cluster. If you move to a new cluster, you'll need to re-seal all secrets.

### Backup encryption keys
To backup the encryption keys (store securely!):
```bash
kubectl get secret -n kube-system sealed-secrets-key -o yaml > sealed-secrets-key-backup.yaml
```
