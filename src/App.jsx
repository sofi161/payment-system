import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PaymentForm from "./components/payments/PaymentForm";
import StatusScreen from "./components/status/StatusScreen";
import TransactionDetails from "./components/transaction/TransactionDetails";
import TransactionHistory from "./components/transaction/TransactionHistory";
import { setSelectedTransaction } from "./features/payment/paymentSlice";
import { usePayment } from "./hooks/usePayment";

export default function App() {
  const dispatch = useDispatch();
  const [formResetKey, setFormResetKey] = useState(0);

  const { transactions, selectedTransactionId } = useSelector(
    (state) => state.payment
  );

  const {
    status,
    transactionId,
    attemptCount,
    maxAttempts,
    canRetry,
    errorMessage,
    currentTransaction,
    isProcessing,
    initiatePayment,
    retryPayment,
    reset,
  } = usePayment();

  const isResultScreen =
    status === "success" || status === "failed" || status === "timeout";

  const selectedTransaction =
    transactions.find((tx) => tx.id === selectedTransactionId) ?? null;

  const handleReset = () => {
    reset();
    setFormResetKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              Checkout
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="text-xs text-slate-500">Payment Gateway</span>
          </div>

          <span className="text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
            Sandbox Mode
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">
          <div className="min-w-0">
            <StatusScreen
              status={status}
              transactionId={transactionId}
              amount={currentTransaction?.amount}
              currency={currentTransaction?.currency}
              timestamp={currentTransaction?.timestamp}
              errorMessage={errorMessage}
              attemptCount={attemptCount}
              maxAttempts={maxAttempts}
              canRetry={canRetry}
              onRetry={retryPayment}
              onReset={handleReset}
            />

            <div className={isResultScreen ? "hidden" : ""}>
              <PaymentForm
                key={formResetKey}
                onPay={initiatePayment}
                isProcessing={isProcessing}
              />
            </div>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-6">
            <TransactionHistory
              transactions={transactions}
              selectedTransactionId={selectedTransactionId}
              onSelectTransaction={(id) => dispatch(setSelectedTransaction(id))}
            />
          </aside>
        </div>

        <TransactionDetails
          transaction={selectedTransaction}
          onClose={() => dispatch(setSelectedTransaction(null))}
        />
      </main>
    </div>
  );
}
