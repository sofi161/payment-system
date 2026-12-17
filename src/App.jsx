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
    <main className="min-h-screen bg-gray-100 p-6">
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

      <TransactionHistory
        transactions={transactions}
        selectedTransactionId={selectedTransactionId}
        onSelectTransaction={(id) => dispatch(setSelectedTransaction(id))}
      />

      <TransactionDetails
        transaction={selectedTransaction}
        onClose={() => dispatch(setSelectedTransaction(null))}
      />
    </main>
  );
}
