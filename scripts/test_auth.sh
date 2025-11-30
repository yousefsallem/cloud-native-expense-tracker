#!/bin/bash

# Colors for output
GREEN='\033[0.32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔐 Testing Authentication Endpoints"
echo "===================================="
echo ""

BASE_URL="http://localhost:8080/api/v1"

# Test 1: Register a new user
echo -e "${YELLOW}Test 1: Register new user${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "testpass123",
    "full_name": "Test User"
  }')

echo "$REGISTER_RESPONSE" | python3 -m json.tool
echo ""

# Test 2: Login with the user
echo -e "${YELLOW}Test 2: Login with credentials${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=testuser&password=testpass123")

echo "$LOGIN_RESPONSE" | python3 -m json.tool

# Extract token
TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ Failed to get token${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Got token: ${TOKEN:0:20}...${NC}"
echo ""

# Test 3: Get current user info
echo -e "${YELLOW}Test 3: Get current user info (authenticated)${NC}"
curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# Test 4: Try to access without token (should fail)
echo -e "${YELLOW}Test 4: Access without token (should fail)${NC}"
curl -s -X GET "$BASE_URL/auth/me" | python3 -m json.tool
echo ""

# Test 5: Create transaction (unauthenticated - currently allowed)
echo -e "${YELLOW}Test 5: Create transaction${NC}"
curl -s -X POST "$BASE_URL/transactions" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50.00,
    "currency": "USD",
    "merchant": "Test Store",
    "description": "Auth test purchase"
  }' | python3 -m json.tool
echo ""

# Test 6: Health check
echo -e "${YELLOW}Test 6: Health check${NC}"
curl -s -X GET "$BASE_URL/health" | python3 -m json.tool
echo ""

echo -e "${GREEN}✅ All authentication tests completed!${NC}"
