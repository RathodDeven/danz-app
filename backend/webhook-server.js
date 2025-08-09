#!/usr/bin/env node

const express = require('express');
const crypto = require('crypto');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.WEBHOOK_PORT || 3001;

// IPN Secret from environment
const IPN_SECRET = process.env.EXPO_PUBLIC_NOWPAYMENTS_IPN_SECRET;

// Middleware to capture raw body for signature verification
app.use(bodyParser.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

// Enable CORS for local testing
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, x-nowpayments-sig');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Webhook server is running' });
});

// NOWPayments IPN webhook endpoint
app.post('/webhooks/nowpayments', (req, res) => {
  console.log('\n📨 Received webhook from NOWPayments');
  console.log('Headers:', req.headers);
  console.log('Body:', JSON.stringify(req.body, null, 2));

  // Get signature from headers
  const receivedSignature = req.headers['x-nowpayments-sig'];
  
  if (!receivedSignature) {
    console.log('⚠️ No signature in headers - this might be a test call');
    res.status(200).json({ received: true, warning: 'No signature provided' });
    return;
  }

  // Verify signature
  const isValid = verifySignature(receivedSignature, req.body);
  
  if (!isValid) {
    console.error('❌ Invalid signature!');
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  console.log('✅ Signature verified successfully');

  // Process the payment
  const { payment_status, payment_id, order_id, pay_amount, pay_currency } = req.body;
  
  console.log(`\n💰 Payment Update:`);
  console.log(`   Payment ID: ${payment_id}`);
  console.log(`   Order ID: ${order_id}`);
  console.log(`   Status: ${payment_status}`);
  console.log(`   Amount: ${pay_amount} ${pay_currency}`);

  // Handle different payment statuses
  switch (payment_status) {
    case 'waiting':
      console.log('⏳ Waiting for payment...');
      break;
    case 'confirming':
      console.log('🔄 Payment confirming on blockchain...');
      break;
    case 'confirmed':
      console.log('✅ Payment confirmed!');
      break;
    case 'sending':
      console.log('📤 Sending to merchant wallet...');
      break;
    case 'finished':
      console.log('🎉 Payment completed successfully!');
      // TODO: Update user subscription in database
      updateUserSubscription(order_id, req.body);
      break;
    case 'failed':
      console.log('❌ Payment failed');
      break;
    case 'refunded':
      console.log('↩️ Payment refunded');
      break;
    case 'expired':
      console.log('⏰ Payment expired');
      break;
  }

  // Always respond with 200 OK to acknowledge receipt
  res.status(200).json({ received: true });
});

// Function to verify NOWPayments signature
function verifySignature(receivedSignature, payload) {
  if (!IPN_SECRET) {
    console.error('❌ IPN Secret not configured!');
    return false;
  }

  // Sort the payload keys alphabetically
  const sortedPayload = {};
  Object.keys(payload)
    .sort()
    .forEach(key => {
      sortedPayload[key] = payload[key];
    });
  
  // Create signature string
  const signatureString = JSON.stringify(sortedPayload);
  
  // Generate HMAC signature
  const hmac = crypto.createHmac('sha512', IPN_SECRET);
  hmac.update(signatureString);
  const expectedSignature = hmac.digest('hex');
  
  return receivedSignature === expectedSignature;
}

// Mock function to update user subscription
function updateUserSubscription(orderId, paymentData) {
  console.log('\n📝 Updating user subscription...');
  
  // Extract subscription info from order_id or order_description
  const orderParts = orderId.split('_');
  const subscriptionType = orderParts[1]; // e.g., 'subscription' or 'support'
  
  console.log(`   Order Type: ${subscriptionType}`);
  console.log(`   User ID: ${orderParts[2] || 'unknown'}`);
  
  // In production, you would:
  // 1. Connect to your database
  // 2. Find the user by ID
  // 3. Update their subscription tier
  // 4. Send confirmation email
  // 5. Log the transaction
  
  console.log('✅ Subscription updated successfully (mock)');
}

// Start the server
app.listen(PORT, () => {
  console.log(`
🚀 NOWPayments Webhook Server Running
====================================
📍 Local URL: http://localhost:${PORT}
🔗 Webhook endpoint: http://localhost:${PORT}/webhooks/nowpayments
❤️ Health check: http://localhost:${PORT}/health

${IPN_SECRET ? '✅ IPN Secret configured' : '❌ WARNING: IPN Secret not found!'}

📝 Next Steps:
1. Install ngrok: npm install -g ngrok
2. Run ngrok: ngrok http ${PORT}
3. Copy the HTTPS URL from ngrok (e.g., https://abc123.ngrok.io)
4. Add webhook URL in NOWPayments dashboard:
   https://abc123.ngrok.io/webhooks/nowpayments
5. Enable IPN callbacks in NOWPayments settings

Press Ctrl+C to stop the server
`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down webhook server...');
  process.exit(0);
});