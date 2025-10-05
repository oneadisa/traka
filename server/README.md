# Expense Tracker Demo Server

A local Node.js server that provides mock banking APIs for the Expense Tracker app demo integration.

## Overview

This server replaces the Pipedream workflows with local endpoints, allowing you to test the demo integration without external API dependencies or rate limits.

## Features

- **Account Verification**: Verify bank account details with predefined test accounts
- **Transaction Simulation**: Simulate bank transactions with realistic responses
- **CORS Support**: Configured for local development
- **Error Handling**: Comprehensive error responses matching the original API
- **Health Check**: Monitor server status

## Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Start the Server

```bash
# Start server only
npm start

# Start with auto-reload (development)
npm run dev
```

### 3. Start Both Server and Expo App

From the project root:

```bash
# Start both server and Expo app concurrently
npm run start:dev

# Or start server only
npm run server
```

## API Endpoints

### Account Verification

**POST** `/verify-account`

Verify bank account details.

**Request:**
```json
{
  "bank_code": "058",
  "account_number": "0123456789"
}
```

**Success Response (200):**
```json
{
  "status": "verified",
  "bank_code": "058",
  "account_number": "0123456789",
  "account_name": "ADEBAYO O."
}
```

**Error Responses:**
- `400` - Invalid input format
- `422` - Account not found

### Transaction Simulation

**POST** `/fire-transaction`

Simulate a bank transaction.

**Request:**
```json
{
  "bank_code": "058",
  "account_number": "0123456789",
  "amount": -7500,
  "currency": "NGN",
  "category": "shopping",
  "note": "Demo order"
}
```

**Success Response (200):**
```json
{
  "event": "transaction.created",
  "id": "txn_demo_1758043331343_altn0fnf8",
  "account_id": "acc_058_0123456789",
  "posted_at": "2025-09-16T17:22:11.347Z",
  "amount": -7500,
  "currency": "NGN",
  "account_number": "0123456789",
  "bank_code": "058",
  "account_name": "ADEBAYO O.",
  "category": "shopping",
  "description": "Demo order",
  "pending": false
}
```

**Error Responses:**
- `400` - Invalid input format
- `422` - Account verification failed

### Health Check

**GET** `/health`

Check server status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-09-16T17:21:58.160Z",
  "endpoints": {
    "verify": "/verify-account",
    "transaction": "/fire-transaction"
  }
}
```

## Test Accounts

The server includes predefined test accounts:

| Bank | Code | Account Number | Account Name |
|------|------|----------------|--------------|
| GTBank | 058 | 0123456789 | ADEBAYO O. |
| Access Bank | 044 | 1234567890 | CHIAMAKA E. |
| First Bank | 011 | 2223334445 | SULAIMON K. |

## Configuration

The server runs on `http://localhost:3001` by default. The app is configured to use these URLs in `app.json`:

```json
{
  "expo": {
    "extra": {
      "verifyUrl": "http://localhost:3001/verify-account",
      "fireTxnUrl": "http://localhost:3001/fire-transaction"
    }
  }
}
```

## Testing

### Using cURL

```bash
# Test account verification
curl -X POST "http://localhost:3001/verify-account" \
  -H "Content-Type: application/json" \
  -d '{"bank_code": "058", "account_number": "0123456789"}'

# Test transaction simulation
curl -X POST "http://localhost:3001/fire-transaction" \
  -H "Content-Type: application/json" \
  -d '{"bank_code": "058", "account_number": "0123456789", "amount": -1000}'
```

### Using Postman

1. Import the `demo-expense-tracker.postman_collection.json`
2. Import the `demo-expense-tracker.postman_environment.json`
3. Update the environment variables:
   - `VERIFY_URL`: `http://localhost:3001/verify-account`
   - `FIRE_TXN_URL`: `http://localhost:3001/fire-transaction`
4. Run the test requests

## Development

### Adding New Test Accounts

Edit `server.js` and add to the `TEST_ACCOUNTS` object:

```javascript
const TEST_ACCOUNTS = {
  "058:0123456789": "ADEBAYO O.",
  "044:1234567890": "CHIAMAKA E.",
  "011:2223334445": "SULAIMON K.",
  "123:9876543210": "YOUR NAME", // Add your test account
};
```

### Modifying Response Format

The server responses match the original Pipedream API format. Modify the response objects in the endpoint handlers to match your needs.

## Troubleshooting

### Server Won't Start

- Check if port 3001 is available
- Ensure Node.js is installed
- Run `npm install` in the server directory

### App Can't Connect

- Verify server is running on `http://localhost:3001`
- Check that `app.json` has the correct URLs
- Restart the Expo app after changing URLs

### CORS Issues

The server includes CORS middleware. If you encounter CORS issues:

1. Check the CORS configuration in `server.js`
2. Ensure the app is making requests to the correct URL
3. Verify the request headers are correct

## Production Notes

⚠️ **This is a demo server for development only. Do not use in production.**

For production use:
- Implement proper authentication
- Add rate limiting
- Use HTTPS
- Add proper logging and monitoring
- Implement database persistence
- Add input validation and sanitization
