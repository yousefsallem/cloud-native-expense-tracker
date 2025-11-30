# SSM Session Manager Access Guide

This guide explains how to access the bastion host using AWS Systems Manager Session Manager instead of SSH.

## Overview

AWS Systems Manager Session Manager provides secure, auditable access to EC2 instances without opening SSH ports or managing SSH keys. All session activity is logged to CloudWatch.

## Benefits

- **No open SSH ports**: Eliminates the attack surface of exposed SSH
- **No SSH keys to manage**: Uses IAM for authentication
- **Session logging**: All commands are logged to CloudWatch
- **No bastion public IP needed**: Can work with instances in private subnets

## Prerequisites

- AWS CLI v2 installed
- Session Manager plugin installed
- IAM permissions to start sessions

## Installing Session Manager Plugin

### macOS
```bash
curl "https://s3.amazonaws.com/session-manager-downloads/plugin/latest/mac/sessionmanager-bundle.zip" -o "sessionmanager-bundle.zip"
unzip sessionmanager-bundle.zip
sudo ./sessionmanager-bundle/install -i /usr/local/sessionmanagerplugin -b /usr/local/bin/session-manager-plugin
```

### Linux
```bash
curl "https://s3.amazonaws.com/session-manager-downloads/plugin/latest/linux_64bit/session-manager-plugin.rpm" -o "session-manager-plugin.rpm"
sudo yum install -y session-manager-plugin.rpm
```

Verify installation:
```bash
session-manager-plugin --version
```

## Connecting to Bastion

### Find the Instance ID

```bash
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=expense-dev-bastion" \
  --query "Reservations[0].Instances[0].InstanceId" \
  --output text
```

### Start a Session

```bash
aws ssm start-session --target i-1234567890abcdef0
```

Replace `i-1234567890abcdef0` with your actual instance ID.

### Using a Helper Script

Create a script `scripts/connect-bastion.sh`:

```bash
#!/bin/bash
INSTANCE_ID=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=expense-${1:-dev}-bastion" \
  --query "Reservations[0].Instances[0].InstanceId" \
  --output text)

if [ "$INSTANCE_ID" = "None" ] || [ -z "$INSTANCE_ID" ]; then
  echo "Error: Bastion instance not found"
  exit 1
fi

echo "Connecting to bastion instance: $INSTANCE_ID"
aws ssm start-session --target "$INSTANCE_ID"
```

Make it executable:
```bash
chmod +x scripts/connect-bastion.sh
```

Use it:
```bash
./scripts/connect-bastion.sh dev
```

## Common Tasks

### Access EKS Cluster from Bastion

Once connected to the bastion:

```bash
# Update kubeconfig
aws eks update-kubeconfig --name expense-cluster-dev --region us-east-1

# Verify access
kubectl get nodes
```

### Access RDS Database

```bash
# Get RDS endpoint from Terraform outputs or AWS console
mysql -h your-rds-endpoint.rds.amazonaws.com -u admin -p
```

### Port Forwarding

Forward a remote port to your local machine:

```bash
aws ssm start-session \
  --target i-1234567890abcdef0 \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["3306"],"localPortNumber":["3306"]}'
```

Then connect locally:
```bash
mysql -h 127.0.0.1 -P 3306 -u admin -p
```

## IAM Permissions Required

Your IAM user/role needs these permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ssm:StartSession"
      ],
      "Resource": [
        "arn:aws:ec2:*:*:instance/*"
      ],
      "Condition": {
        "StringLike": {
          "ssm:resourceTag/Name": "expense-*-bastion"
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "ssm:TerminateSession",
        "ssm:ResumeSession"
      ],
      "Resource": [
        "arn:aws:ssm:*:*:session/${aws:username}-*"
      ]
    }
  ]
}
```

## Viewing Session History

View session history in CloudWatch Logs:

```bash
aws logs tail /aws/ssm/session-logs --follow
```

Or in the AWS Console:
1. Go to Systems Manager > Session Manager
2. Click "Session history"
3. View all past sessions and their logs

## Troubleshooting

### "TargetNotConnected" error
The SSM agent may not be running. Check the instance:
```bash
aws ssm describe-instance-information \
  --filters "Key=InstanceIds,Values=i-1234567890abcdef0"
```

### Permission denied
Verify your IAM permissions allow `ssm:StartSession` for the instance.

### Session Manager plugin not found
Reinstall the Session Manager plugin following the installation steps above.
