
import { useDispatch, useSelector } from "react-redux";

import {
  resetPayment,
  startPayment,
} from "./features/payment/paymentSlice";

import PaymentForm from "./components/payments/PaymentForm";

export default function ReduxTest() {
  const dispatch = useDispatch();

  const { status, attemptCount } = useSelector(
    (state) => state.payment
  );

  const handlePayment = (paymentData) => {
    const transactionId = crypto.randomUUID();

    dispatch(
      startPayment({
        transactionId,
        paymentData,
      })
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-xl mx-auto mb-6 bg-white p-4 rounded-lg">
        <h2 className="text-lg font-bold">
          Payment Status: {status}
        </h2>

        <p>Attempts: {attemptCount}</p>

        <button
          onClick={() => dispatch(resetPayment())}
          className="mt-3 px-4 py-2 bg-gray-800 text-white rounded"
        >
          Reset Payment
        </button>
      </div>

      <PaymentForm
        onPay={handlePayment}
        isProcessing={status === "processing"}
      />

    </div>
  );
}
