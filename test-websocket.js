const WebSocket = require('ws');

// Test WebSocket connection and real-time updates
const ws = new WebSocket('ws://localhost:3001');

ws.on('open', function open() {
  console.log('✅ Connected to WebSocket server');
  console.log('📱 Listening for real-time transaction updates...');
  console.log('💡 Send a transaction via API to see real-time updates');
});

ws.on('message', function message(data) {
  try {
    const parsed = JSON.parse(data);
    console.log('📨 Received message:', parsed.type);
    
    if (parsed.type === 'transaction_created') {
      console.log('💰 Real-time transaction received:');
      console.log('   ID:', parsed.data.id);
      console.log('   Amount:', parsed.data.currency, Math.abs(parsed.data.amount));
      console.log('   Recipient:', parsed.data.account_name);
      console.log('   Category:', parsed.data.category);
      console.log('   Description:', parsed.data.description);
      console.log('   Time:', new Date(parsed.data.posted_at).toLocaleString());
      console.log('---');
    } else if (parsed.type === 'connection') {
      console.log('🔌', parsed.message);
    }
  } catch (error) {
    console.error('❌ Error parsing message:', error);
  }
});

ws.on('close', function close() {
  console.log('🔌 WebSocket connection closed');
});

ws.on('error', function error(err) {
  console.error('❌ WebSocket error:', err);
});

// Keep the script running
console.log('🚀 WebSocket test client started');
console.log('📋 To test:');
console.log('   1. Start the server: npm run server');
console.log('   2. Send a transaction via API or app');
console.log('   3. Watch for real-time updates here');
console.log('   4. Press Ctrl+C to exit');
