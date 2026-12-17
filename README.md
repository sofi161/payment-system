# React Payment Gateway

A client-side payment gateway checkout application built with React, Vite, Redux Toolkit, `redux-persist`, and Tailwind CSS. It implements card validation (including Luhn checks), live card preview, simulated gateway responses with `AbortController` timeout cancellation, idempotent retries, and persistent transaction history.

## Live Demo

Deployment URL: `https://your-deployment-url.vercel.app` _(replace after deploying to Vercel)_

## Features

- **Payment Form & Live Card Preview**: Cardholder name, auto-formatted card number, `MM/YY` expiry, CVV, amount, and currency selector (`INR` / `USD`) with real-time card preview.
- **Card Network Detection & Validation**: Supports Visa (`4`), Mastercard (`51`–`55`, `2221`–`2720`), and American Express (`34`, `37`) with length checks, Luhn checksum validation, expiry validation, network-specific CVV lengths (4 digits for Amex, 3 for Visa/Mastercard), and positive decimal amount validation.
- **Mock Payment Gateway**: Randomized outcomes simulating network latency and `AbortSignal` cancellation.
- **Payment Lifecycle States**: Distinct UI for `idle`, `processing`, `success`, `failed`, and `timeout`, with keyboard focus moved to the result heading when a result appears.
- **Timeout Cancellation**: Aborts gateway requests that exceed 6 seconds using `AbortController`.
- **Retry & Idempotency**: Up to 3 total attempts per transaction reusing the same transaction ID, updating a single history entry instead of creating duplicates.
- **Transaction History & Details**: Responsive transaction list with empty state, status badges, and an accessible modal showing full transaction details.
- **Persistent History**: Saves sanitized transaction history to `localStorage` via `redux-persist`.

## Technologies Used

- React 19 & Vite 8
- Redux Toolkit & React Redux
- `redux-persist` (`localStorage`)
- Tailwind CSS v4
- ESLint & Node.js built-in test runner (`node --test`)

## Project Structure

```text
src/
├── app/
│   └── store.js                        # Redux store + redux-persist config & transform
├── components/
│   ├── payments/
│   │   ├── CardPreview.jsx             # Live card preview UI
│   │   └── PaymentForm.jsx             # Controlled payment form & field validation
│   ├── status/
│   │   └── StatusScreen.jsx            # Processing, success, failed, and timeout views
│   └── transaction/
│       ├── TransactionDetails.jsx      # Accessible modal for selected transaction
│       └── TransactionHistory.jsx      # Persistent transaction list
├── features/
│   └── payment/
│       └── paymentSlice.js             # Payment state, actions, and idempotent reducers
├── hooks/
│   └── usePayment.js                   # Orchestrates submission, timeout, retry, cleanup
├── services/
│   └── mockGateway.js                  # Simulated payment gateway with AbortSignal
├── utils/
│   ├── cardUtils.js                    # BIN detection, formatting, lengths, Luhn check
│   ├── formatters.js                   # Amount, timestamp, and status style helpers
│   └── validation.js                   # Reusable field and form validators
├── App.jsx
└── main.jsx
tests/
└── payment.test.mjs                    # Automated tests for validation, gateway, and slice
```

## Installation & Local Development

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Run automated tests, linter, and production build:

   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Payment Lifecycle

1. **Form Submission (`idle` -> `processing`)**: Valid form submission triggers `initiatePayment` in `src/hooks/usePayment.js`, which generates a UUID `transactionId`, dispatches `startPayment`, and inserts one transaction record (`addTransaction`) in Redux.
2. **Gateway Execution**: `usePayment` creates an `AbortController`, schedules a 6-second timer, and calls `processPayment(payload, signal)` in `src/services/mockGateway.js`.
3. **Completion (`success` / `failed` / `timeout`)**: Clears timers, updates the existing Redux transaction record via `updateTransaction`, sets the final payment status, and moves keyboard focus to the result heading in `StatusScreen.jsx`.
4. **Reset (`-> idle`)**: Clicking **Make Another Payment** / **Start New Payment** clears active state and resets the form while preserving persisted transaction history.

## Mock Gateway Probabilities & Delays

`src/services/mockGateway.js` uses `Math.random()` and `setTimeout` to simulate three outcomes:

| Outcome          | Probability | Simulated Delay | Behavior                                                     |
| ---------------- | ----------- | --------------- | ------------------------------------------------------------ |
| Success          | 60%         | ~2 seconds      | Resolves with transaction confirmation and ISO timestamp     |
| Failed           | 25%         | ~2 seconds      | Rejects with a readable reason (e.g., `Insufficient funds`)  |
| Delayed response | 15%         | ~8 seconds      | Simulates a slow gateway response so the 6s timeout triggers |

## Timeout Handling

The frontend enforces a **6-second timeout** (`PAYMENT_TIMEOUT_MS = 6000`) using `AbortController`. When a delayed (~8s) gateway response exceeds 6 seconds, `controller.abort()` fires:

- `mockGateway.js` listens for the `abort` event, clears its pending timer, removes its event listener, and rejects with an `AbortError`.
- `usePayment.js` transitions the state to `timeout`, explaining that the gateway did not respond in time rather than falsely claiming the card was declined.
- Stale request IDs and `inFlightRef` prevent cancelled or duplicate responses from mutating Redux state.

## Retry & Idempotency

- Each transaction allows up to **3 total attempts** (`MAX_PAYMENT_ATTEMPTS = 3`), where the initial submission is Attempt 1.
- Retries are permitted only after `failed` or `timeout` outcomes and are disabled during `processing`, on `success`, and after 3 attempts.
- Every retry reuses the original `transactionId` and dispatches `updateTransaction` instead of `addTransaction`, keeping **one history record per transaction** with the latest status, attempt count, timestamp, and failure reason (cleared on retry/success).

## Transaction History Persistence

- `redux-persist` persists only the `transactions` array in `localStorage` (`whitelist: ["transactions"]`).
- Transient states (`status`, `currentTransactionId`, `attemptCount`, `selectedTransactionId`, `errorMessage`) are excluded so refreshing the browser always restores the checkout state to `idle`.
- A `redux-persist` transform (`sanitizePersistedTransactions`) normalizes any interrupted `"processing"` record to `"failed"` on persist/rehydrate so a refreshed page never stays stuck in a loading state.

## Security Considerations

- **No sensitive card storage**: Full card numbers, CVV codes, expiry dates, and cardholder names are never stored in Redux history or `localStorage`. Only `{ id, amount, currency, status, attemptCount, errorMessage, timestamp }` are persisted.
- **Sanitized error messages**: `getGatewayErrorMessage` maps gateway and unexpected runtime errors to safe user-facing messages so raw JavaScript error objects or stack traces are never shown in the UI.

## Assumptions & Limitations

- All payment processing and card validation are client-side simulations; no real payment processor or backend API is connected.
- Supported card networks are Visa, Mastercard (`51`–`55`, `2221`–`2720`), and American Express (`34`, `37`).
- Supported currencies are `INR` and `USD`, with amounts capped at `10,000,000`.
