import { useEffect, useRef } from "react";
import {
  formatAmount,
  formatFullTimestamp,
  STATUS_STYLES,
} from "../../utils/formatters";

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
        className="w-full mb-4 bg-white rounded-lg border border-slate-200 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      >
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Processing payment
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Attempt {attemptCount} of {maxAttempts}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Waiting for gateway confirmation. Please keep this page open.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "success") {
    const style = STATUS_STYLES.success;

    return (
      <section
        role="status"
        aria-live="polite"
        className="w-full bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="text-base font-semibold text-slate-900 outline-none"
              >
                Payment successful
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Transaction approved by the gateway.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium shrink-0 ${style.badgeClass}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`}
            />
            {style.label}
          </span>
        </div>

        <dl className="divide-y divide-slate-100 text-sm my-4">
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Amount</dt>
            <dd className="min-w-0 font-semibold text-slate-900 text-right">
              {formatAmount(amount, currency)}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Transaction ID</dt>
            <dd className="min-w-0 font-mono text-xs text-slate-800 break-all text-right">
              {transactionId}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Attempt</dt>
            <dd className="min-w-0 text-slate-800 text-right">
              Attempt {attemptCount} of {maxAttempts}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Timestamp</dt>
            <dd className="min-w-0 text-slate-800 text-right">
              {formatFullTimestamp(timestamp)}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={onReset}
          className="w-full h-10 rounded-md text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          Make another payment
        </button>
      </section>
    );
  }

  const isTimeout = status === "timeout";
  const style = isTimeout ? STATUS_STYLES.timeout : STATUS_STYLES.failed;

  return (
    <section
      role="alert"
      className="w-full bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
              isTimeout
                ? "bg-amber-50 border-amber-200 text-amber-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {isTimeout ? (
              <svg
                className="h-5 w-5"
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
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </div>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-base font-semibold text-slate-900 outline-none"
            >
              {isTimeout ? "Gateway request timed out" : "Payment failed"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Attempt {attemptCount} of {maxAttempts}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium shrink-0 ${style.badgeClass}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`}
          />
          {style.label}
        </span>
      </div>

      <div
        className={`mt-4 rounded-md border px-3.5 py-2.5 text-xs ${
          isTimeout
            ? "bg-amber-50/70 border-amber-200 text-amber-900"
            : "bg-rose-50/70 border-rose-200 text-rose-800"
        }`}
      >
        {errorMessage ||
          (isTimeout
            ? "The payment gateway did not respond within the expected time. We cannot confirm whether the payment was completed."
            : "Your payment could not be processed.")}
      </div>

      <dl className="divide-y divide-slate-100 text-sm my-4">
        <div className="py-2.5 flex justify-between gap-4">
          <dt className="shrink-0 text-slate-500">Transaction ID</dt>
          <dd className="min-w-0 font-mono text-xs text-slate-800 break-all text-right">
            {transactionId}
          </dd>
        </div>
        <div className="py-2.5 flex justify-between gap-4">
          <dt className="shrink-0 text-slate-500">Attempts</dt>
          <dd className="min-w-0 text-slate-800 text-right">
            Attempt {attemptCount} of {maxAttempts}
          </dd>
        </div>
      </dl>

      {!canRetry && (
        <p className="text-xs text-slate-500 mb-3">
          Maximum retry attempts reached for this transaction.
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={onRetry}
          disabled={!canRetry}
          className="flex-1 h-10 rounded-md text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          Retry payment
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex-1 h-10 rounded-md text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          Start new payment
        </button>
      </div>
    </section>
  );
}
