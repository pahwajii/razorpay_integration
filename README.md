# Subscription-based Payment System with Webhook Reconciliation

This project provides a subscription-based payment flow using Razorpay, with webhook verification and idempotent processing.

## Requirements

- Node.js 18+ (recommended)
- MongoDB (local or hosted)
- Razorpay account with API keys and webhook secret

## Project Structure

- `backend-my/` Express + MongoDB backend
- `my-subscription-app/` React + Vite frontend

## Setup (Backend)

1. Install dependencies:
   ```bash
   cd backend-my
   npm install
   ```
2. Create a `.env` file in `backend-my/`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/razorpay_demo

   JWT_SECRET=your_jwt_secret

   RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=your_key_secret
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

   RAZORPAY_PLAN_STARTER_399=plan_xxxxxxxxxxxx
   RAZORPAY_PLAN_PRO_699=plan_yyyyyyyyyyyy
   ```
3. Start the backend:
   ```bash
   npm run dev
   ```

## Setup (Frontend)

1. Install dependencies:
   ```bash
   cd my-subscription-app
   npm install
   ```
2. Start the frontend:
   ```bash
   npm run dev
   ```

## Webhook Setup

- Configure the webhook URL in Razorpay Dashboard:
  - `POST http://localhost:5000/api/webhooks/razorpay`
- Use the same webhook secret in the Dashboard and in `RAZORPAY_WEBHOOK_SECRET`.
- The webhook handler verifies signatures and ignores duplicate events.

## Payment Flow (Sequence Diagram)

```
User          Frontend           Backend                Razorpay
 |               |                  |                      |
 | Subscribe     |                  |                      |
 |-------------->| create sub req   |                      |
 |               |----------------->| create subscription  |
 |               |                  |--------------------->|
 |               |                  |   subscription id    |
 |               |<-----------------|<---------------------|
 | Razorpay UI   | open checkout    |                      |
 |<--------------|                  |                      |
 | Pay           |                  |                      |
 |-------------->| payment success  |                      |
 |               |----------------->| verify subscription  |
 |               |                  | (signature check)    |
 |               |                  | update user status   |
 |               |                  |                      |
 |               |                  |<---------------------|
 |               |                  |  webhook events      |
 |               |                  |  (charged/cancelled) |
 |               |                  | verify signature     |
 |               |                  | idempotency check    |
 |               |                  | update user status   |
 |               |                  |                      |
```

## Payment Lifecycle Explanation

1. **Subscription creation**: The frontend requests a subscription from the backend, which creates it in Razorpay and returns a `subscription_id`.
2. **Checkout and payment**: The frontend opens Razorpay checkout and completes payment.
3. **Client-side verification**: The backend verifies the payment signature for the subscription and updates the user record with the subscription details.
4. **Webhook reconciliation**: Razorpay sends subscription webhooks (`subscription.charged`, `subscription.cancelled`, `subscription.halted`) to the backend at `/api/webhooks/razorpay`.
5. **Signature verification**: The webhook handler validates the `x-razorpay-signature` using the raw request body and the webhook secret.
6. **Idempotency**: Each webhook event is stored by `event_id` (or a hash fallback of the raw body). Duplicate events are ignored.
7. **User state update**: The user's `subscriptionStatus` and `role` are updated based on the webhook event.

## Webhook Security Notes

- Webhook signature verification is enforced using the configured `RAZORPAY_WEBHOOK_SECRET`.
- Idempotency is enforced to prevent duplicate processing of retried webhook deliveries.

## Notes

- Update plan IDs in `.env` to match your Razorpay plans.
- The backend expects MongoDB to be reachable at `MONGO_URI`.
- Frontend and backend run independently; keep both running for the full flow.
