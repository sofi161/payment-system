import { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addTransaction,
  resetPayment,
  setErrorMessage,
  setPaymentStatus,
  startPayment,
  updateTransaction,
} from "../features/payment/paymentSlice.js";
import {
  getGatewayErrorMessage,
  processPayment,
} from "../services/mockGateway.js";

export const PAYMENT_TIMEOUT_MS = 6000;
export const MAX_PAYMENT_ATTEMPTS = 3;

export function usePayment() {
  const dispatch = useDispatch();
  const {
    status,
    currentTransactionId,
    attemptCount,
    errorMessage,
    transactions,
  } = useSelector((state) => state.payment);

  const abortControllerRef = useRef(null);
  const timeoutIdRef = useRef(null);
  const inFlightRef = useRef(false);
  const requestIdRef = useRef(0);
  const lastPayloadRef = useRef(null);

  const clearActiveRequest = useCallback(() => {
    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    abortControllerRef.current = null;
    inFlightRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;

      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      inFlightRef.current = false;
    };
  }, []);

  const executeAttempt = useCallback(
    async (paymentData, transactionId, attemptNumber, isRetry) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      let timedOut = false;

      dispatch(startPayment({ transactionId }));

      if (isRetry) {
        dispatch(
          updateTransaction({
            id: transactionId,
            amount: paymentData.amount,
            currency: paymentData.currency,
            status: "processing",
            attemptCount: attemptNumber,
            errorMessage: null,
            timestamp: new Date().toISOString(),
          })
        );
      } else {
        dispatch(
          addTransaction({
            id: transactionId,
            amount: paymentData.amount,
            currency: paymentData.currency,
            status: "processing",
            attemptCount: attemptNumber,
            errorMessage: null,
            timestamp: new Date().toISOString(),
          })
        );
      }

      timeoutIdRef.current = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, PAYMENT_TIMEOUT_MS);

      try {
        const result = await processPayment(
          { ...paymentData, transactionId },
          controller.signal
        );

        // Ignore stale completions if the request was cancelled or superseded.
        if (requestIdRef.current !== requestId || timedOut) {
          return;
        }

        clearActiveRequest();

        dispatch(
          updateTransaction({
            id: transactionId,
            status: "success",
            amount: result.amount ?? paymentData.amount,
            currency: result.currency ?? paymentData.currency,
            attemptCount: attemptNumber,
            errorMessage: null,
            timestamp: result.timestamp,
          })
        );
        dispatch(setPaymentStatus("success"));
      } catch (error) {
        if (requestIdRef.current !== requestId) {
          return;
        }

        clearActiveRequest();

        if (error?.name === "AbortError" && timedOut) {
          const timeoutMessage =
            "The payment gateway did not respond within the expected time. We cannot confirm whether the payment went through.";
          dispatch(setErrorMessage(timeoutMessage));
          dispatch(
            updateTransaction({
              id: transactionId,
              amount: paymentData.amount,
              currency: paymentData.currency,
              status: "timeout",
              attemptCount: attemptNumber,
              errorMessage: timeoutMessage,
              timestamp: new Date().toISOString(),
            })
          );
          dispatch(setPaymentStatus("timeout"));
          return;
        }

        if (error?.name === "AbortError") {
          return;
        }

        const friendlyMessage = getGatewayErrorMessage(error);
        dispatch(setErrorMessage(friendlyMessage));
        dispatch(
          updateTransaction({
            id: transactionId,
            amount: paymentData.amount,
            currency: paymentData.currency,
            status: "failed",
            attemptCount: attemptNumber,
            errorMessage: friendlyMessage,
            timestamp: new Date().toISOString(),
          })
        );
        dispatch(setPaymentStatus("failed"));
      }
    },
    [clearActiveRequest, dispatch]
  );

  const initiatePayment = useCallback(
    (paymentData) => {
      if (inFlightRef.current || status === "processing") return;

      const transactionId = crypto.randomUUID();
      lastPayloadRef.current = paymentData;
      executeAttempt(paymentData, transactionId, 1, false);
    },
    [executeAttempt, status]
  );

  const canRetry =
    (status === "failed" || status === "timeout") &&
    attemptCount < MAX_PAYMENT_ATTEMPTS;

  const retryPayment = useCallback(() => {
    if (inFlightRef.current || status === "processing") return;
    if (
      !lastPayloadRef.current ||
      !currentTransactionId ||
      (status !== "failed" && status !== "timeout") ||
      attemptCount >= MAX_PAYMENT_ATTEMPTS
    ) {
      return;
    }

    executeAttempt(
      lastPayloadRef.current,
      currentTransactionId,
      attemptCount + 1,
      true
    );
  }, [attemptCount, currentTransactionId, executeAttempt, status]);

  const reset = useCallback(() => {
    requestIdRef.current += 1;

    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    inFlightRef.current = false;
    lastPayloadRef.current = null;
    dispatch(resetPayment());
  }, [dispatch]);

  const currentTransaction =
    transactions.find((tx) => tx.id === currentTransactionId) ?? null;

  return {
    status,
    transactionId: currentTransactionId,
    attemptCount,
    maxAttempts: MAX_PAYMENT_ATTEMPTS,
    canRetry,
    errorMessage,
    currentTransaction,
    isProcessing: status === "processing",
    initiatePayment,
    retryPayment,
    reset,
  };
}
