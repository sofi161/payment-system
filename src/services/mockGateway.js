const STANDARD_DELAY_MS = 2000;
const DELAYED_RESPONSE_MS = 8000;

const FAILURE_REASONS = [
  "Insufficient funds",
  "Payment declined",
  "Card issuer unavailable",
  "Transaction not permitted",
];

function createAbortError() {
  if (typeof DOMException !== "undefined") {
    return new DOMException("Payment request was aborted.", "AbortError");
  }

  const error = new Error("Payment request was aborted.");
  error.name = "AbortError";
  return error;
}

function createGatewayError(message, code = "PAYMENT_FAILED") {
  const error = new Error(message);
  error.name = "GatewayError";
  error.code = code;
  return error;
}

function pickFailureReason() {
  const index = Math.floor(Math.random() * FAILURE_REASONS.length);
  return FAILURE_REASONS[index];
}

export function getGatewayErrorMessage(error) {
  if (!error) {
    return "Payment could not be completed. Please try again.";
  }

  if (error.name === "AbortError") {
    return "Payment request timed out or was cancelled.";
  }

  if (error.name === "GatewayError" && typeof error.message === "string") {
    return error.message;
  }

  return "Unable to process payment right now. Please try again.";
}

export function processPayment(paymentPayload, signal) {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  const payload = paymentPayload ?? {};
  const roll = Math.random();

  let outcome = "success";
  let delay = STANDARD_DELAY_MS;

  if (roll >= 0.6 && roll < 0.85) {
    outcome = "failed";
  } else if (roll >= 0.85) {
    outcome = "delayed";
    delay = DELAYED_RESPONSE_MS;
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    let timerId = null;

    const cleanup = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }

      if (signal) {
        signal.removeEventListener("abort", onAbort);
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(createAbortError());
    };

    if (signal) {
      signal.addEventListener("abort", onAbort, { once: true });
    }

    timerId = setTimeout(() => {
      if (settled || signal?.aborted) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(createAbortError());
        }
        return;
      }

      settled = true;
      cleanup();

      if (outcome === "failed") {
        reject(createGatewayError(pickFailureReason()));
        return;
      }

      resolve({
        status: "success",
        transactionId: payload.transactionId ?? crypto.randomUUID(),
        amount: payload.amount,
        currency: payload.currency,
        delayed: outcome === "delayed",
        message:
          outcome === "delayed"
            ? "Payment approved after delay."
            : "Payment approved.",
        timestamp: new Date().toISOString(),
      });
    }, delay);
  });
}
