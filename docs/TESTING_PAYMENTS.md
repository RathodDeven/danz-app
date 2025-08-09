# Testing NOWPayments Integration

## Quick Start

### 1. Set up the local webhook server

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start the webhook server
npm start
```

The server will run on `http://localhost:3001`

### 2. Expose your local server with ngrok

```bash
# Install ngrok globally (if not already installed)
npm install -g ngrok

# In a new terminal, expose your webhook server
ngrok http 3001
```

You'll see output like:
```
Forwarding: https://abc123-unique.ngrok.io -> http://localhost:3001
```

Copy the HTTPS URL (e.g., `https://abc123-unique.ngrok.io`)

### 3. Configure NOWPayments Dashboard

1. Log in to [NOWPayments Dashboard](https://account.nowpayments.io)
2. Go to **Settings** → **IPN Callbacks**
3. Enter your webhook URL: `https://YOUR-NGROK-URL.ngrok.io/webhooks/nowpayments`
4. Save the settings

### 4. Test in the App

1. Start your Expo app:
   ```bash
   npm start
   ```

2. Navigate to Profile → Subscription
3. Select a paid tier (Mover, Groover, or Legend)
4. Choose Cryptocurrency payment
5. Complete the payment with a small test amount

## Testing Flow

### Option 1: Full End-to-End Test (Recommended)
- Use small amounts of real cryptocurrency (e.g., $20 worth)
- Tests the complete flow including blockchain confirmations
- Provides real webhook callbacks at each status change

### Option 2: Using Webhook.site (Quick Testing)
1. Go to [webhook.site](https://webhook.site)
2. Copy your unique URL
3. Add it to NOWPayments IPN settings
4. Make a test payment to see the webhook data

### Option 3: Manual Testing with cURL
```bash
# Test your local webhook endpoint
curl -X POST http://localhost:3001/webhooks/nowpayments \
  -H "Content-Type: application/json" \
  -H "x-nowpayments-sig: test-signature" \
  -d '{
    "payment_id": "5745022610",
    "payment_status": "finished",
    "pay_address": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    "price_amount": 19.99,
    "price_currency": "usd",
    "pay_amount": 0.00017125,
    "pay_currency": "btc",
    "order_id": "danz_subscription_1234567890",
    "order_description": "DANZ Mover Subscription"
  }'
```

## Payment Status Flow

1. **created** - Payment created, waiting for customer
2. **waiting** - Waiting for blockchain confirmation
3. **confirming** - Payment detected, confirming on blockchain
4. **confirmed** - Payment confirmed
5. **sending** - Sending to merchant wallet
6. **finished** - Payment complete ✅
7. **failed** - Payment failed ❌
8. **expired** - Payment window expired ⏰

## Monitoring Webhooks

Your local webhook server will log:
- All incoming webhook calls
- Signature verification status
- Payment status updates
- Mock subscription updates

Watch the terminal running `webhook-server.js` to see real-time updates.

## Testing Different Scenarios

### Successful Payment
1. Complete a real payment with minimum amount ($19.99)
2. Watch webhook server logs for status updates
3. Verify subscription update in app

### Expired Payment
1. Start a payment but don't complete it
2. Wait for expiration (usually 24 hours)
3. Verify expired webhook is received

### Different Cryptocurrencies
Test with various supported currencies:
- Bitcoin (BTC) - slower confirmations
- Ethereum (ETH) - moderate speed
- USDC/USDT - faster on supported chains
- Binance Smart Chain (BNB) - fast and cheap

## Troubleshooting

### No Webhooks Received
- Check ngrok is running and connected
- Verify webhook URL in NOWPayments dashboard
- Ensure IPN callbacks are enabled
- Check firewall/network settings

### Signature Verification Fails
- Verify IPN secret matches in .env and dashboard
- Check webhook server is using correct secret
- Ensure payload is not modified

### Payment Not Updating in App
- Check webhook server logs for errors
- Verify order_id format is correct
- Ensure database connection (when implemented)

## Security Notes

⚠️ **For Production:**
- Never expose your IPN secret
- Always verify webhook signatures
- Use HTTPS for webhook endpoints
- Implement idempotency for webhook processing
- Log all payment events for audit trail
- Set up monitoring and alerts

## Next Steps

After testing locally:
1. Deploy backend to production
2. Update webhook URL in NOWPayments
3. Test with production credentials
4. Implement database updates
5. Add email notifications
6. Set up monitoring