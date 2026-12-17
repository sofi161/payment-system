import { useEffect, useRef } from "react";

function formatAmount(amount, currency) {
  if (amount === undefined || amount === null) return "";
  const symbol = currency === "INR" ? "₹" : "$";
  const formatted = Number(amount).toFixed(2);
  return `${symbol}${formatted} (${currency})`;
}

function formatTimestamp(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleString();
}

export default function StatusScreen({
  status,
  transactionId,
  amount,
  currency,
  timestamp,
  errorMessage,
  attemptCount,
  maxAttempts,
  canRetry,
  onRetry,
  onReset,
}) {
  const headingRef = useRef(null);

  useEffect(() => {
    if (status === "success" || status === "failed" || status === "timeout") {
      headingRef.current?.focus();
    }
  }, [status]);

  if (status === "idle") {
    return null;
  }

  if (status === "processing") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-xl mx-auto mb-6 bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-blue-100"
      >
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="h-10 w-10 shrink-0 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin"
          />
          <div className="min-w-0">
            <h2 className="text-base font-bold text-gray-900">
              Processing your payment...
            </h2>
            <p className="text-sm text-gray-600 mt-0.5">
              Waiting for gateway confirmation. Please do not close or refresh
              this page.
            </p>
            {transactionId && (
              <p className="text-xs text-gray-500 mt-1 truncate">
                Transaction ID: {transactionId} (Attempt {attemptCount} of{" "}
                {maxAttempts})
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <section
        role="status"
        aria-live="polite"
        className="w-full max-w-xl mx-auto bg-white rounded-xl p-6 sm:p-8 shadow-sm text-center"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600"
        >
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold text-gray-900 outline-none"
        >
          Payment Successful
        </h2>

        <p className="text-sm text-gray-600 mt-2">
          Your payment has been approved and processed.
        </p>

        <dl className="mt-6 rounded-lg bg-gray-50 p-4 text-left text-sm space-y-3">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Transaction ID</dt>
            <dd className="font-mono text-gray-900 break-all text-right">
              {transactionId}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Amount</dt>
            <dd className="font-semibold text-gray-900">
              {formatAmount(amount, currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Timestamp</dt>
            <dd className="text-gray-900 text-right">
              {formatTimestamp(timestamp)}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={onReset}
          className="mt-6 w-full h-12 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          Make Another Payment
        </button>
      </section>
    );
  }

  if (status === "timeout") {
    return (
      <section
        role="alert"
        className="w-full max-w-xl mx-auto bg-white rounded-xl p-6 sm:p-8 shadow-sm text-center"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600"
        >
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold text-gray-900 outline-none"
        >
          Request Timed Out
        </h2>

        <p className="text-sm text-gray-600 mt-2">
          {errorMessage ||
            "The payment gateway did not respond within the expected time. We cannot confirm whether the payment was completed."}
        </p>

        <dl className="mt-6 rounded-lg bg-gray-50 p-4 text-left text-sm space-y-3">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Transaction ID</dt>
            <dd className="font-mono text-gray-900 break-all text-right">
              {transactionId}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Attempts</dt>
            <dd className="text-gray-900">
              Attempt {attemptCount} of {maxAttempts}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="flex-1 h-12 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              Retry Payment
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="flex-1 h-12 rounded-lg font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            Start New Payment
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      role="alert"
      className="w-full max-w-xl mx-auto bg-white rounded-xl p-6 sm:p-8 shadow-sm text-center"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600"
      >
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold text-gray-900 outline-none"
      >
        Payment Failed
      </h2>

      <p className="text-sm text-red-600 mt-2 font-medium">
        {errorMessage || "Your payment could not be processed."}
      </p>

      <dl className="mt-6 rounded-lg bg-gray-50 p-4 text-left text-sm space-y-3">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Transaction ID</dt>
          <dd className="font-mono text-gray-900 break-all text-right">
            {transactionId}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Attempts</dt>
          <dd className="text-gray-900">
            Attempt {attemptCount} of {maxAttempts}
          </dd>
        </div>
      </dl>

      {!canRetry && (
        <p className="text-xs text-gray-500 mt-3">
          Maximum retry attempts reached for this transaction.
        </p>
      )}

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        {canRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 h-12 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            Retry Payment
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="flex-1 h-12 rounded-lg font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          Start New Payment
        </button>
      </div>
    </section>
  );
}
