import { useState } from "react";

import PaymentForm from "./components/payments/PaymentForm";
import StatusScreen from "./components/status/StatusScreen";
import { usePayment } from "./hooks/usePayment";

export default function App() {
  const [formResetKey, setFormResetKey] = useState(0);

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
    </main>
  );
}
