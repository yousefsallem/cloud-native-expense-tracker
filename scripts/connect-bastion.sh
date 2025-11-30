#!/bin/bash
# Helper script to connect to bastion host via SSM Session Manager
# Usage: ./connect-bastion.sh [environment]
# Example: ./connect-bastion.sh dev

set -e

ENVIRONMENT=${1:-dev}

echo "Looking for bastion instance in environment: $ENVIRONMENT"

INSTANCE_ID=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=expense-${ENVIRONMENT}-bastion" \
            "Name=instance-state-name,Values=running" \
  --query "Reservations[0].Instances[0].InstanceId" \
  --output text)

if [ "$INSTANCE_ID" = "None" ] || [ -z "$INSTANCE_ID" ]; then
  echo "Error: Bastion instance not found for environment: $ENVIRONMENT"
  echo "Make sure the instance is running and you have the correct AWS credentials"
  exit 1
fi

echo "Found bastion instance: $INSTANCE_ID"
echo "Starting SSM session..."
echo ""

aws ssm start-session --target "$INSTANCE_ID"
