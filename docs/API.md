# API Documentation

The Expense Tracker API provides endpoints for managing financial transactions.

## Base URL

**Production**: `https://api.expense-tracker.com/api/v1`  
**Local Development**: `http://localhost:8080/api/v1`

## Authentication

The API uses OAuth2 with Password Flow (Bearer Token).

1. Register a new user via `/auth/register`.
2. Login via `/auth/login` to get an access token.
3. Include the token in the `Authorization` header for protected endpoints:
   `Authorization: Bearer <access_token>`

## Endpoints

### Authentication

#### Register User
Create a new user account.

- **URL**: `/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "username": "jdoe",
    "password": "securepassword123",
    "full_name": "John Doe"
  }
  ```
- **Response**: `201 Created`

#### Login
Authenticate and retrieve an access token.

- **URL**: `/auth/login`
- **Method**: `POST`
- **Body** (x-www-form-urlencoded):
  - `username`: jdoe
  - `password`: securepassword123
- **Response**:
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1Ni...",
    "token_type": "bearer"
  }
  ```

#### Get Current User
Retrieve profile information for the authenticated user.

- **URL**: `/auth/me`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "id": 1,
    "email": "user@example.com",
    "username": "jdoe",
    "full_name": "John Doe",
    "disabled": false
  }
  ```

### Health Check
Check the health status of the service and its dependencies.

- **URL**: `/health`
- **Method**: `GET`
- **Response**:
  ```json
  {
    "status": "ok",
    "timestamp": "2024-01-01T12:00:00Z",
    "database": "up",
    "redis": "up"
  }
  ```

### List Transactions
Retrieve a paginated list of transactions.

- **URL**: `/transactions`
- **Method**: `GET`
- **Query Params**:
  - `skip` (int, default=0): Number of records to skip.
  - `limit` (int, default=100): Max records to return.
- **Response**:
  ```json
  {
    "transactions": [
      {
        "id": 1,
        "amount": 50.0,
        "currency": "USD",
        "merchant": "Amazon",
        "date": "2024-01-01T10:00:00Z"
      }
    ],
    "total": 1
  }
  ```

### Create Transaction
Create a new transaction record.

- **URL**: `/transactions`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "amount": 50.0,
    "currency": "USD",
    "merchant": "Amazon",
    "description": "Office supplies"
  }
  ```
- **Response**: `201 Created`

### Get Transaction
Retrieve a specific transaction by ID.

- **URL**: `/transactions/{id}`
- **Method**: `GET`
- **Response**:
  ```json
  {
    "id": 1,
    "amount": 50.0,
    "currency": "USD",
    "merchant": "Amazon",
    "date": "2024-01-01T10:00:00Z"
  }
  ```

### Update Transaction
Update an existing transaction.

- **URL**: `/transactions/{id}`
- **Method**: `PUT`
- **Body**:
  ```json
  {
    "amount": 75.0,
    "currency": "USD",
    "merchant": "Amazon",
    "description": "Updated description"
  }
  ```
- **Response**:
  ```json
  {
    "id": 1,
    "amount": 75.0,
    "currency": "USD",
    "merchant": "Amazon",
    "date": "2024-01-01T10:00:00Z",
    "description": "Updated description"
  }
  ```

### Delete Transaction
Delete a specific transaction.

- **URL**: `/transactions/{id}`
- **Method**: `DELETE`
- **Response**: `204 No Content`
