# NOWPayments Integration Guide

## Overview
DANZ mobile app integrates NOWPayments API to accept cryptocurrency payments for subscriptions and facilitator support. The integration supports Bitcoin (BTC), Ethereum (ETH), USDC, USDT, BNB, and Solana (SOL).

## Features

### 1. Subscription Payments
- **Tiers**: Mover ($9.99), Groover ($19.99), Legend ($49.99)
- **Flow**: Select tier → Choose crypto → Create payment → Monitor status → Update subscription

### 2. Facilitator Support
- **Types**: One-time tips, Monthly support, Event-specific tips
- **Flow**: Select amount → Choose payment method → Process payment → Record support

### 3. Payment Status Tracking
- Real-time status polling (every 5 seconds)
- Visual status indicators
- Automatic timeout handling (30 minutes)
- Success/failure notifications

## Setup Instructions

### 1. Get NOWPayments API Key
1. Sign up at [NOWPayments](https://nowpayments.io)
2. Navigate to [API Keys](https://account.nowpayments.io/api-keys)
3. Generate a new API key
4. Optional: Set up IPN Secret for webhook security

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```env
EXPO_PUBLIC_NOWPAYMENTS_API_KEY=your_api_key_here
EXPO_PUBLIC_NOWPAYMENTS_IPN_SECRET=your_ipn_secret_here
EXPO_PUBLIC_USE_SANDBOX=false  # Set to true for testing
EXPO_PUBLIC_API_URL=https://api.danz.app
```

### 3. Set Up Webhook Endpoint (Backend)
Configure your backend to receive NOWPayments IPN callbacks:

```javascript
// Example Express.js webhook handler
app.post('/webhooks/nowpayments', async (req, res) => {
  const signature = req.headers['x-nowpayments-sig'];
  const payload = req.body;
  
  // Verify signature
  if (!verifyIPNSignature(payload, signature)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Process payment update
  await processPaymentUpdate(payload);
  
  res.status(200).json({ success: true });
});
```

## API Integration

### Service Structure
```
src/services/
├── nowPaymentsService.ts    # Main NOWPayments API service
├── payment.ts               # Generic payment service (Stripe + NOWPayments)
└── webhookHandlers.ts       # Webhook processing logic
```

### Key Methods

#### Create Subscription Payment
```typescript
const payment = await nowPaymentsService.createSubscriptionPayment(
  'groover',              // tier
  'btc',                  // cryptocurrency
  userId,                 // user ID
  userEmail              // optional email
);
```

#### Create Facilitator Support Payment
```typescript
const payment = await nowPaymentsService.createFacilitatorPayment(
  25.00,                  // amount in USD
  'eth',                  // cryptocurrency
  facilitatorId,          // facilitator ID
  'tip',                  // support type
  userId,                 // user ID
  userEmail              // optional email
);
```

#### Monitor Payment Status
```typescript
nowPaymentsService.startPaymentStatusPolling(
  paymentId,
  (status) => {
    console.log('Payment status:', status.payment_status);
    if (status.payment_status === 'finished') {
      // Handle success
    }
  },
  5000  // poll interval in ms
);
```

## Payment Flow

### 1. Payment Creation
```mermaid
User selects plan/amount
    ↓
Choose cryptocurrency
    ↓
Call createPayment()
    ↓
Display payment address + QR code
    ↓
Start status polling
```

### 2. Status Monitoring
```mermaid
waiting → confirming → confirmed → finished
                ↓           ↓          ↓
            (1-2 conf)  (3+ conf)  (complete)
```

### 3. Webhook Processing
```mermaid
NOWPayments sends IPN
    ↓
Verify signature
    ↓
Update payment status
    ↓
Update user records
    ↓
Send notifications
```

## Payment Statuses

| Status | Description | Action Required |
|--------|-------------|-----------------|
| `waiting` | Waiting for payment | Show payment instructions |
| `confirming` | Payment detected, awaiting confirmations | Show progress |
| `confirmed` | Payment confirmed | Update UI |
| `sending` | Sending to merchant | Wait |
| `partially_paid` | Insufficient amount received | Show warning |
| `finished` | Payment complete | Update subscription/support |
| `failed` | Payment failed | Show error |
| `refunded` | Payment refunded | Handle refund |
| `expired` | Payment expired | Allow retry |

## Database Schema

### Payments Table
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  payment_id VARCHAR(255) UNIQUE,
  user_id UUID REFERENCES users(id),
  type VARCHAR(50), -- 'subscription' or 'support'
  amount DECIMAL(10,2),
  currency VARCHAR(10),
  crypto_amount DECIMAL(20,8),
  crypto_currency VARCHAR(10),
  status VARCHAR(50),
  metadata JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Subscriptions Table
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  tier VARCHAR(50),
  payment_id VARCHAR(255),
  amount DECIMAL(10,2),
  currency VARCHAR(10),
  status VARCHAR(50),
  started_at TIMESTAMP,
  expires_at TIMESTAMP
);
```

### Facilitator Support Table
```sql
CREATE TABLE facilitator_support (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  facilitator_id UUID REFERENCES facilitators(id),
  support_type VARCHAR(50),
  amount DECIMAL(10,2),
  currency VARCHAR(10),
  payment_id VARCHAR(255),
  created_at TIMESTAMP
);
```

## Security Considerations

### 1. API Key Security
- Store API keys in environment variables
- Never commit keys to version control
- Use different keys for development/production

### 2. Webhook Verification
```typescript
// Verify IPN signature
const verifyIPNSignature = (payload: any, signature: string): boolean => {
  const hmac = crypto.createHmac('sha512', IPN_SECRET);
  const sortedPayload = Object.keys(payload)
    .sort()
    .reduce((result, key) => {
      result[key] = payload[key];
      return result;
    }, {});
  
  hmac.update(JSON.stringify(sortedPayload));
  const calculatedSignature = hmac.digest('hex');
  
  return calculatedSignature === signature;
};
```

### 3. Amount Validation
- Always validate payment amounts on the backend
- Check for minimum payment amounts per currency
- Verify exact amounts to prevent underpayment

## Testing

### 1. Sandbox Mode
Set `EXPO_PUBLIC_USE_SANDBOX=true` to use NOWPayments sandbox API.

### 2. Test Payments
Use testnet cryptocurrencies:
- Bitcoin Testnet
- Ethereum Goerli
- Polygon Mumbai

### 3. Status Simulation
In sandbox mode, you can manually update payment status:
```bash
curl -X POST https://api.sandbox.nowpayments.io/v1/payment/{payment_id}/update \
  -H "x-api-key: your_sandbox_key" \
  -d '{"payment_status": "finished"}'
```

## Troubleshooting

### Common Issues

1. **Payment Not Detected**
   - Check correct network (mainnet vs testnet)
   - Verify exact amount sent
   - Check transaction confirmations

2. **Status Not Updating**
   - Verify API key is correct
   - Check polling is active
   - Ensure payment hasn't expired

3. **Webhook Not Received**
   - Verify callback URL is accessible
   - Check IPN secret configuration
   - Review server logs

### Debug Logging
Enable debug mode in the service:
```typescript
// In nowPaymentsService.ts
const DEBUG = true;  // Enable logging
```

## Support

- NOWPayments Documentation: https://documenter.getpostman.com/view/7907941/2s93JusNJt
- NOWPayments Support: support@nowpayments.io
- DANZ Support: support@danz.app