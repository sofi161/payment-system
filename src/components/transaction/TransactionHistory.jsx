import {
  formatAmount,
  formatTimestamp,
  STATUS_STYLES,
} from "../../utils/formatters";

export default function TransactionHistory({
  transactions = [],
  selectedTransactionId,
  onSelectTransaction,
}) {
  return (
    <section
      aria-labelledby="transaction-history-heading"
      className="w-full max-w-xl mx-auto mt-8 bg-white rounded-xl p-5 sm:p-7 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2
          id="transaction-history-heading"
          className="text-lg font-bold text-gray-900"
        >
          Transaction History
        </h2>
        <span className="text-xs font-medium text-gray-500">
          {transactions.length}{" "}
          {transactions.length === 1 ? "record" : "records"}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-6 text-center">
          <p className="text-sm font-medium text-gray-700">
            No transactions yet
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Your payment attempts and final statuses will appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {transactions.map((tx) => {
            const statusStyle = STATUS_STYLES[tx.status] ?? {
              label: tx.status || "Unknown",
              badgeClass: "bg-gray-100 text-gray-700",
            };
            const isSelected = tx.id === selectedTransactionId;
            const attempts = tx.attemptCount ?? 1;

            return (
              <li key={tx.id}>
                <button
                  type="button"
                  onClick={() => onSelectTransaction(tx.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left rounded-lg border p-4 transition-colors ${
                    isSelected
                      ? "border-blue-500 bg-blue-50/40"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900">
                      {formatAmount(tx.amount, tx.currency)}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle.badgeClass}`}
                    >
                      {statusStyle.label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-gray-500">
                    <span className="font-mono truncate">ID: {tx.id}</span>
                    <span>
                      {attempts} {attempts === 1 ? "attempt" : "attempts"} ·{" "}
                      {formatTimestamp(tx.timestamp)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
