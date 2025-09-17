# Payment Services Migration Needed

The following payment services still reference REST API endpoints that have been removed. These need to be migrated to GraphQL:

## Files requiring migration:
- `payment.ts` - Main payment service
- `stripePayments.ts` - Stripe integration
- `nowPaymentsService.ts` - NOWPayments integration

## Required GraphQL mutations/queries:

### Stripe
- `mutation CreatePaymentIntent`
- `mutation ConfirmPayment`
- `mutation CreateSubscription`
- `mutation CancelSubscription`
- `query GetSubscriptionStatus`

### NOWPayments
- `mutation CreateCryptoPayment`
- `query GetPaymentStatus`

## Webhooks
Webhooks endpoints also need to be implemented:
- `/webhooks/stripe`
- `/webhooks/nowpayments`

Note: These can either be:
1. Implemented as GraphQL mutations
2. Kept as minimal REST endpoints specifically for payment processing
3. Implemented as separate serverless functions