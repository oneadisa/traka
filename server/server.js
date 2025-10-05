const express = require('express');
const cors = require('cors');
const WebSocket = require('ws');
const http = require('http');
const admin = require('firebase-admin');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const PORT = process.env.PORT || 3002;

// Initialize Firebase Admin SDK
// Note: You'll need to add your Firebase service account key
// For now, we'll use a placeholder that won't break the server
try {
  // Uncomment and configure when you have Firebase service account key
  // const serviceAccount = require('./path-to-your-service-account-key.json');
  // admin.initializeApp({
  //   credential: admin.credential.cert(serviceAccount)
  // });
  console.log('Firebase Admin SDK not initialized - add service account key to enable push notifications');
} catch (error) {
  console.log('Firebase Admin SDK initialization skipped:', error.message);
}

// Middleware
app.use(cors());
app.use(express.json());

// Test accounts from the Postman collection
const TEST_ACCOUNTS = {
  "058:0123456789": "ADEBAYO O.",
  "044:1234567890": "CHIAMAKA E.",
  "011:2223334445": "SULAIMON K."
};

// WebSocket connection management
const clients = new Set();

// Device token storage (in production, use a database)
const deviceTokens = new Map(); // userId -> { expoPushToken, fcmToken }

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('📱 New WebSocket client connected');
  clients.add(ws);

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to Traka Demo Server',
    timestamp: new Date().toISOString()
  }));

  // Handle client disconnect
  ws.on('close', () => {
    console.log('📱 WebSocket client disconnected');
    clients.delete(ws);
  });

  // Handle client errors
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Broadcast function to send data to all connected clients
function broadcastToClients(data) {
  const message = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Push notification functions
async function sendPushNotification(token, notificationData) {
  try {
    if (!admin.apps.length) {
      console.log('🚫 Firebase Admin SDK not initialized, cannot send FCM push notification');
      console.log('💡 To enable real push notifications, add Firebase service account key to server');
      return false;
    }

    const message = {
      token: token,
      notification: {
        title: notificationData.title,
        body: notificationData.body,
      },
      data: {
        type: notificationData.type,
        transactionId: notificationData.transactionId || '',
        amount: notificationData.amount?.toString() || '',
        currency: notificationData.currency || '₦',
        merchant: notificationData.merchant || '',
        category: notificationData.category || '',
      },
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Successfully sent FCM push notification:', response);
    return true;
  } catch (error) {
    console.error('❌ Error sending FCM push notification:', error);
    return false;
  }
}

async function sendPushNotificationToUser(userId, notificationData) {
  const tokens = deviceTokens.get(userId);
  if (!tokens) {
    console.log(`No device tokens found for user: ${userId}`);
    return false;
  }

  let success = false;
  
  // Try FCM token first
  if (tokens.fcmToken) {
    success = await sendPushNotification(tokens.fcmToken, notificationData);
  }
  
  // Try Expo push token if FCM failed or doesn't exist
  if (!success && tokens.expoPushToken) {
    try {
      // Check if it's a mock token (development mode)
      if (tokens.expoPushToken.includes('mock-')) {
        console.log('🔧 Mock Expo push token detected - simulating successful push notification');
        console.log(`📤 Would send push notification: "${notificationData.title}" - "${notificationData.body}"`);
        success = true;
        return success;
      }

      console.log(`📤 Attempting Expo push notification to: ${tokens.expoPushToken.substring(0, 20)}...`);
      
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: tokens.expoPushToken,
          title: notificationData.title,
          body: notificationData.body,
          data: notificationData.data || {},
          sound: 'default',
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.data && result.data[0] && result.data[0].status === 'ok') {
        console.log('✅ Successfully sent Expo push notification:', result.data[0]);
        success = true;
      } else {
        console.log('⚠️ Expo push notification failed:', result);
      }
    } catch (error) {
      console.error('❌ Error sending Expo push notification:', error);
    }
  } else if (!tokens.expoPushToken) {
    console.log('📵 No Expo push token available for user:', userId);
  }

  return success;
}

// Helper function to validate bank code format
function isValidBankCode(bankCode) {
  return /^\d{3}$/.test(bankCode);
}

// Helper function to validate account number format
function isValidAccountNumber(accountNumber) {
  return /^\d{10}$/.test(accountNumber);
}

// Helper function to generate transaction ID
function generateTransactionId() {
  return `txn_demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Helper function to generate account ID
function generateAccountId(bankCode, accountNumber) {
  return `acc_${bankCode}_${accountNumber}`;
}

// Device Registration Endpoint
app.post('/register-device', (req, res) => {
  try {
    const { userId, expoPushToken, fcmToken } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: "user_id_required"
      });
    }

    if (!expoPushToken && !fcmToken) {
      return res.status(400).json({
        error: "at_least_one_token_required"
      });
    }

    // Store device tokens
    deviceTokens.set(userId, {
      expoPushToken: expoPushToken || null,
      fcmToken: fcmToken || null,
      registeredAt: new Date().toISOString()
    });

    console.log(`Device tokens registered for user: ${userId}`);

    res.status(200).json({
      status: "registered",
      userId,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({
      error: "internal_server_error"
    });
  }
});

// Test Notification Endpoint
app.post('/test-notification', (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: "user_id_required"
      });
    }

    const notificationData = {
      title: '🔔 Test Notification',
      body: 'Your expense tracker notifications are working!',
      type: 'test',
      data: { type: 'test' }
    };

    sendPushNotificationToUser(userId, notificationData).then(success => {
      res.status(200).json({
        status: "notification_sent",
        success,
        timestamp: new Date().toISOString()
      });
    }).catch(error => {
      console.error('Error sending test notification:', error);
      res.status(500).json({
        error: "notification_failed"
      });
    });

  } catch (error) {
    console.error('Test notification error:', error);
    res.status(500).json({
      error: "internal_server_error"
    });
  }
});

// Account Verification Endpoint
app.post('/verify-account', (req, res) => {
  try {
    const { bank_code, account_number } = req.body;

    // Validate input
    if (!bank_code || !account_number) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    if (!isValidBankCode(bank_code)) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    if (!isValidAccountNumber(account_number)) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    // Check if account exists
    const accountKey = `${bank_code}:${account_number}`;
    const accountName = TEST_ACCOUNTS[accountKey];

    if (!accountName) {
      return res.status(422).json({
        error: "name_mismatch_or_not_found"
      });
    }

    // Return success response
    res.status(200).json({
      status: "verified",
      bank_code,
      account_number,
      account_name: accountName
    });

  } catch (error) {
    console.error('Account verification error:', error);
    res.status(500).json({
      error: "internal_server_error"
    });
  }
});

// Transaction Simulation Endpoint
app.post('/fire-transaction', (req, res) => {
  try {
    const { 
      bank_code, 
      account_number, 
      amount, 
      currency = 'NGN',
      category,
      note
    } = req.body;

    // Validate required parameters
    if (!bank_code || !account_number || amount === undefined) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    if (!isValidBankCode(bank_code)) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    if (!isValidAccountNumber(account_number)) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    if (typeof amount !== 'number' || isNaN(amount)) {
      return res.status(400).json({
        error: "invalid_input"
      });
    }

    // Check if account exists (verification)
    const accountKey = `${bank_code}:${account_number}`;
    const accountName = TEST_ACCOUNTS[accountKey];

    if (!accountName) {
      return res.status(422).json({
        error: "verification_failed"
      });
    }

    // Generate transaction response
    const transactionId = generateTransactionId();
    const accountId = generateAccountId(bank_code, account_number);
    const postedAt = new Date().toISOString();

    const transactionResponse = {
      event: "transaction.created",
      id: transactionId,
      account_id: accountId,
      posted_at: postedAt,
      amount: amount,
      currency: currency,
      account_number: account_number,
      bank_code: bank_code,
      account_name: accountName,
      pending: false
    };

    // Add optional fields if provided
    if (category) {
      transactionResponse.category = category;
    }

    if (note) {
      transactionResponse.description = note;
    }

    // Broadcast transaction to all connected clients
    broadcastToClients({
      type: 'transaction_created',
      data: transactionResponse,
      timestamp: new Date().toISOString()
    });

    // Send push notification to user (if device tokens are registered)
    // For demo purposes, we'll use the account name as userId
    // In production, you'd have a proper user mapping
    const userId = accountName.replace(/\s+/g, '_').toLowerCase();
    
    const notificationData = {
      title: '💳 New Transaction',
      body: `₦${amount.toLocaleString()} at ${category || 'Unknown'}`,
      type: 'transaction',
      transactionId: transactionId,
      amount: amount,
      currency: currency,
      merchant: category || 'Unknown',
      category: category
    };

    sendPushNotificationToUser(userId, notificationData).then(success => {
      console.log(`Push notification ${success ? 'sent' : 'failed'} for user: ${userId}`);
    });

    res.status(200).json(transactionResponse);

  } catch (error) {
    console.error('Transaction simulation error:', error);
    res.status(500).json({
      error: "internal_server_error"
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    endpoints: {
      verify: "/verify-account",
      transaction: "/fire-transaction"
    }
  });
});

// Root endpoint with API info
app.get('/', (req, res) => {
  res.json({
    name: "Traka Demo Server",
    version: "1.0.0",
    description: "Local mock server for Traka demo integration with push notifications",
    endpoints: {
      "POST /verify-account": "Verify bank account details",
      "POST /fire-transaction": "Simulate bank transactions",
      "POST /register-device": "Register device for push notifications",
      "POST /test-notification": "Send test push notification",
      "GET /health": "Health check"
    },
    features: [
      "Real-time WebSocket updates",
      "Push notifications (Firebase FCM + Expo)",
      "Account verification",
      "Transaction simulation"
    ],
    testAccounts: Object.keys(TEST_ACCOUNTS).map(key => {
      const [bank_code, account_number] = key.split(':');
      return {
        bank_code,
        account_number,
        account_name: TEST_ACCOUNTS[key]
      };
    })
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: "internal_server_error",
    message: "An unexpected error occurred"
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: "not_found",
    message: "Endpoint not found"
  });
});

// Start server
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Demo server running on http://0.0.0.0:${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   POST /verify-account - Account verification`);
  console.log(`   POST /fire-transaction - Transaction simulation`);
  console.log(`   POST /register-device - Register device for push notifications`);
  console.log(`   POST /test-notification - Send test push notification`);
  console.log(`   GET /health - Health check`);
  console.log(`   GET / - API information`);
  console.log(`   WS / - WebSocket connection for real-time updates`);
  console.log(`\n🔧 Test accounts:`);
  Object.keys(TEST_ACCOUNTS).forEach(key => {
    const [bank_code, account_number] = key.split(':');
    console.log(`   ${bank_code}:${account_number} - ${TEST_ACCOUNTS[key]}`);
  });
  console.log(`\n📱 Update your app.json to use: http://192.168.1.97:${PORT}`);
  console.log(`🔌 WebSocket URL: ws://192.168.1.97:${PORT}`);
  console.log(`🌐 Server accessible from any device on your network`);
});

module.exports = app;
