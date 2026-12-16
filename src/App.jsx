import { useDispatch, useSelector } from "react-redux"
import { resetPayment, startPayment } from "./features/payment/paymentSlice";

export default function ReduxTest(){
  const dispatch = useDispatch();

  const {status, attemptCount} = useSelector(
    (state) => state.payment
  )
  const handlePayment = () => {
    dispatch(
      startPayment({
        transactionId: crypto.randomUUID(),
      }),
    )
  }

  return (
    <div>
      <h2>Status: {status}</h2>
      <p>Attempts: {attemptCount}</p>

      <button onClick={handlePayment}>Start Payment</button>
      <button onClick={() => dispatch(resetPayment())}>Reset Payment</button>
    </div>
  )
}