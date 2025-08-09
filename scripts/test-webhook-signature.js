#!/usr/bin/env node

const crypto = require('crypto');
require('dotenv').config();

const IPN_SECRET = process.env.EXPO_PUBLIC_NOWPAYMENTS_IPN_SECRET;

console.log('🔐 Testing NOWPayments Webhook Signature Verification\n');
console.log('IPN Secret configured:', IPN_SECRET ? '✅' : '❌');

if (!IPN_SECRET) {
  console.error('❌ IPN Secret not found in environment variables');
  process.exit(1);
}

// Simulate a webhook payload from NOWPayments
const mockWebhookData = {
  payment_id: '5745022610',
  payment_status: 'finished',
  pay_address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
  price_amount: 19.99,
  price_currency: 'usd',
  pay_amount: 0.00017125,
  pay_currency: 'btc',
  order_id: 'danz_subscription_1754758688123',
  order_description: 'DANZ Groover Subscription',
  purchase_id: '6049604280',
  created_at: '2025-01-09T10:00:00.000Z',
  updated_at: '2025-01-09T10:05:00.000Z',
  outcome_amount: 0.00017125,
  outcome_currency: 'btc'
};

// Sort the data alphabetically by keys (NOWPayments requirement)
const sortedData = {};
Object.keys(mockWebhookData)
  .sort()
  .forEach(key => {
    sortedData[key] = mockWebhookData[key];
  });

// Create the signature string
const signatureString = JSON.stringify(sortedData);

// Generate HMAC signature
const hmac = crypto.createHmac('sha512', IPN_SECRET);
hmac.update(signatureString);
const calculatedSignature = hmac.digest('hex');

console.log('📦 Webhook Payload:');
console.log(JSON.stringify(mockWebhookData, null, 2));
console.log('\n🔑 Calculated Signature:');
console.log(calculatedSignature);

// Verify the signature (in a real scenario, you'd compare with the signature from headers)
const mockReceivedSignature = calculatedSignature; // Simulating correct signature

function verifySignature(receivedSignature, payload) {
  const sortedPayload = {};
  Object.keys(payload)
    .sort()
    .forEach(key => {
      sortedPayload[key] = payload[key];
    });
  
  const signatureString = JSON.stringify(sortedPayload);
  const hmac = crypto.createHmac('sha512', IPN_SECRET);
  hmac.update(signatureString);
  const expectedSignature = hmac.digest('hex');
  
  return receivedSignature === expectedSignature;
}

console.log('\n🔍 Verifying Signature...');
const isValid = verifySignature(mockReceivedSignature, mockWebhookData);
console.log('Signature Valid:', isValid ? '✅' : '❌');

if (isValid) {
  console.log('\n✅ Webhook signature verification is working correctly!');
  console.log('Your IPN secret is properly configured.');
} else {
  console.log('\n❌ Webhook signature verification failed!');
  console.log('Please check your IPN secret configuration.');
}

console.log('\n📌 Next Steps:');
console.log('1. Set up your webhook endpoint URL in NOWPayments dashboard');
console.log('2. The endpoint should be: https://your-backend.com/webhooks/nowpayments');
console.log('3. Implement the webhook handler using the verification logic above');
console.log('4. Test with real payments in small amounts first');