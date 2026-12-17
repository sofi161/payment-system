import { useEffect, useRef } from "react";
import {
  formatAmount,
  formatFullTimestamp,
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
    dotClass: "bg-slate-400",
    badgeClass: "bg-slate-100 text-slate-700 border border-slate-200",
  };
  const attempts = transaction.attemptCount ?? 1;
  const showFailureReason =
    (transaction.status === "failed" || transaction.status === "timeout") &&
    transaction.errorMessage;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-details-heading"
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 sm:p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3
              id="transaction-details-heading"
              className="text-base font-semibold text-slate-900"
            >
              Transaction details
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Recorded payment summary
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium shrink-0 ${statusStyle.badgeClass}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`}
            />
            {statusStyle.label}
          </span>
        </div>

        <dl className="divide-y divide-slate-100 text-sm my-4">
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Transaction ID</dt>
            <dd className="min-w-0 font-mono text-xs text-slate-900 break-all text-right">
              {transaction.id}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Amount</dt>
            <dd className="min-w-0 font-semibold text-slate-900 text-right">
              {formatAmount(transaction.amount, transaction.currency)}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Currency</dt>
            <dd className="min-w-0 text-slate-900 text-right">
              {transaction.currency}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Final status</dt>
            <dd className="min-w-0 font-medium text-slate-900 text-right">
              {statusStyle.label}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Attempts</dt>
            <dd className="min-w-0 text-slate-900 text-right">
              {attempts} {attempts === 1 ? "attempt" : "attempts"}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Timestamp</dt>
            <dd className="min-w-0 text-slate-900 text-right">
              {formatFullTimestamp(transaction.timestamp)}
            </dd>
          </div>
          {showFailureReason && (
            <div className="pt-3">
              <dt className="text-xs font-medium text-slate-500 mb-1">
                Failure reason
              </dt>
              <dd className="rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                {transaction.errorMessage}
              </dd>
            </div>
          )}
        </dl>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="w-full h-10 rounded-md text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}
