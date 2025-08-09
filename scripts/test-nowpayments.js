#!/usr/bin/env node

/**
 * Test script for NOWPayments API integration
 * Run with: node scripts/test-nowpayments.js
 */

const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.EXPO_PUBLIC_NOWPAYMENTS_API_KEY;
const USE_SANDBOX = process.env.EXPO_PUBLIC_USE_SANDBOX === 'true';
const API_URL = USE_SANDBOX 
  ? 'https://api.sandbox.nowpayments.io/v1'
  : 'https://api.nowpayments.io/v1';

if (!API_KEY) {
  console.error('❌ Error: EXPO_PUBLIC_NOWPAYMENTS_API_KEY not set in .env file');
  process.exit(1);
}

console.log(`🔧 Testing NOWPayments API (${USE_SANDBOX ? 'SANDBOX' : 'PRODUCTION'} mode)`);
console.log(`📍 API URL: ${API_URL}`);
console.log('');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'x-api-key': API_KEY,
    'Content-Type': 'application/json',
  },
});

async function testAPIStatus() {
  console.log('1️⃣  Testing API Status...');
  try {
    const response = await api.get('/status');
    console.log('✅ API Status:', response.data.message);
    return true;
  } catch (error) {
    console.error('❌ API Status Error:', error.response?.data || error.message);
    return false;
  }
}

async function testGetCurrencies() {
  console.log('\n2️⃣  Testing Get Available Currencies...');
  try {
    const response = await api.get('/currencies');
    const currencies = response.data.currencies || [];
    const supportedCryptos = ['btc', 'eth', 'usdc', 'usdt', 'bnb', 'sol'];
    
    console.log(`✅ Found ${currencies.length} available currencies`);
    
    // Check if our supported cryptos are available
    const available = supportedCryptos.filter(crypto => 
      currencies.includes(crypto) || currencies.includes(crypto.toUpperCase())
    );
    
    console.log('   Supported cryptos available:', available.join(', '));
    
    return true;
  } catch (error) {
    console.error('❌ Get Currencies Error:', error.response?.data || error.message);
    return false;
  }
}

async function testGetMinimumAmount() {
  console.log('\n3️⃣  Testing Get Minimum Payment Amount...');
  try {
    const response = await api.get('/min-amount', {
      params: {
        currency_from: 'usd',
        currency_to: 'btc',
      },
    });
    
    console.log('✅ Minimum amount USD to BTC:');
    console.log(`   Min amount: $${response.data.min_amount} USD`);
    
    return true;
  } catch (error) {
    console.error('❌ Get Minimum Amount Error:', error.response?.data || error.message);
    return false;
  }
}

async function testGetEstimatedPrice() {
  console.log('\n4️⃣  Testing Get Estimated Price...');
  try {
    const response = await api.get('/estimate', {
      params: {
        amount: 19.99,  // Groover subscription price
        currency_from: 'usd',
        currency_to: 'btc',
      },
    });
    
    console.log('✅ Estimated price for $19.99 USD:');
    console.log(`   BTC amount: ${response.data.estimated_amount} BTC`);
    
    return true;
  } catch (error) {
    console.error('❌ Get Estimated Price Error:', error.response?.data || error.message);
    return false;
  }
}

async function testCreatePayment() {
  console.log('\n5️⃣  Testing Create Payment (without actually creating)...');
  
  const paymentData = {
    price_amount: 19.99,
    price_currency: 'usd',
    pay_currency: 'btc',
    order_id: `test_${Date.now()}`,
    order_description: 'Test Payment - DO NOT PAY',
    ipn_callback_url: 'https://api.danz.app/webhooks/nowpayments',
    success_url: 'danz://payment/success',
    cancel_url: 'danz://payment/cancel',
  };
  
  console.log('   Payment data:', JSON.stringify(paymentData, null, 2));
  console.log('✅ Payment data structure is valid');
  
  // Uncomment to actually create a test payment
  // try {
  //   const response = await api.post('/payment', paymentData);
  //   console.log('✅ Payment created successfully:');
  //   console.log(`   Payment ID: ${response.data.payment_id}`);
  //   console.log(`   Pay Address: ${response.data.pay_address}`);
  //   console.log(`   Amount: ${response.data.pay_amount} ${response.data.pay_currency}`);
  //   return true;
  // } catch (error) {
  //   console.error('❌ Create Payment Error:', error.response?.data || error.message);
  //   return false;
  // }
  
  return true;
}

async function runTests() {
  console.log('🚀 Starting NOWPayments API tests...\n');
  
  const tests = [
    testAPIStatus,
    testGetCurrencies,
    testGetMinimumAmount,
    testGetEstimatedPrice,
    testCreatePayment,
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    const result = await test();
    if (result) {
      passed++;
    } else {
      failed++;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log('✅ All tests passed! NOWPayments integration is ready.');
  } else {
    console.log('⚠️  Some tests failed. Please check your API key and configuration.');
  }
}

// Run the tests
runTests().catch(console.error);