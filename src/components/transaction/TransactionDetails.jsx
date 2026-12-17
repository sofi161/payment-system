import { useEffect, useRef } from "react";
import {
  formatAmount,
  formatTimestamp,
  STATUS_STYLES,
} from "../../utils/formatters";

export default function TransactionDetails({ transaction, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!transaction) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) {
    return null;
  }

  const statusStyle = STATUS_STYLES[transaction.status] ?? {
    label: transaction.status || "Unknown",
    badgeClass: "bg-gray-100 text-gray-700",
  };
  const attempts = transaction.attemptCount ?? 1;
  const showFailureReason =
    (transaction.status === "failed" || transaction.status === "timeout") &&
    transaction.errorMessage;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-details-heading"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="transaction-details-heading"
              className="text-lg font-bold text-gray-900"
            >
              Transaction Details
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Summary of payment record
            </p>
          </div>

          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle.badgeClass}`}
          >
            {statusStyle.label}
          </span>
        </div>

        <dl className="mt-5 rounded-lg bg-gray-50 p-4 text-sm space-y-3">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Transaction ID</dt>
            <dd className="font-mono text-gray-900 break-all text-right">
              {transaction.id}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Amount</dt>
            <dd className="font-semibold text-gray-900">
              {formatAmount(transaction.amount, transaction.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Currency</dt>
            <dd className="text-gray-900">{transaction.currency}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Final Status</dt>
            <dd className="font-medium text-gray-900">{statusStyle.label}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Attempt Count</dt>
            <dd className="text-gray-900">
              {attempts} {attempts === 1 ? "attempt" : "attempts"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Timestamp</dt>
            <dd className="text-gray-900 text-right">
              {formatTimestamp(transaction.timestamp)}
            </dd>
          </div>
          {showFailureReason && (
            <div className="pt-2 border-t border-gray-200">
              <dt className="text-gray-500 mb-1">Failure Reason</dt>
              <dd className="text-red-600 font-medium">
                {transaction.errorMessage}
              </dd>
            </div>
          )}
        </dl>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-11 rounded-lg font-semibold text-white bg-gray-800 hover:bg-gray-900 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
