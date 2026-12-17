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
      className="w-full bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col lg:max-h-[calc(100vh-8.5rem)]"
    >
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2
            id="transaction-history-heading"
            className="text-base font-semibold text-slate-900"
          >
            Recent transactions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a record to inspect full details
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
          {transactions.length}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No transactions yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Completed and attempted payments will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-y-auto flex-1">
          {transactions.map((tx) => {
            const statusStyle = STATUS_STYLES[tx.status] ?? {
              label: tx.status || "Unknown",
              dotClass: "bg-slate-400",
              badgeClass: "bg-slate-100 text-slate-700 border border-slate-200",
            };
            const isSelected = tx.id === selectedTransactionId;

            return (
              <li key={tx.id}>
                <button
                  type="button"
                  onClick={() => onSelectTransaction(tx.id)}
                  aria-pressed={isSelected}
                  aria-label={`View details for ${formatAmount(tx.amount, tx.currency)}, ${statusStyle.label}`}
                  className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 ${
                    isSelected
                      ? "bg-slate-50"
                      : "hover:bg-slate-50/80"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {formatAmount(tx.amount, tx.currency)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {formatTimestamp(tx.timestamp)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${statusStyle.badgeClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`}
                      />
                      {statusStyle.label}
                    </span>

                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 text-slate-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.75}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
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
