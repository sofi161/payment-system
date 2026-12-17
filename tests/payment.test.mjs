import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";

import {
  detectCardType,
  getCardNumberLength,
  getCvvLength,
  isValidLuhn,
} from "../src/utils/cardUtils.js";
import {
  validateAmount,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateName,
  validatePaymentForm,
} from "../src/utils/validation.js";
import {
  getGatewayErrorMessage,
  processPayment,
} from "../src/services/mockGateway.js";
import paymentReducer, {
  addTransaction,
  resetPayment,
  setErrorMessage,
  setPaymentStatus,
  setSelectedTransaction,
  startPayment,
  updateTransaction,
} from "../src/features/payment/paymentSlice.js";

describe("cardUtils", () => {
  it("detects Visa, Mastercard (51-55 and 2221-2720), and Amex (34, 37)", () => {
    assert.equal(detectCardType("4111111111111111"), "Visa");
    assert.equal(detectCardType("5100000000000008"), "Mastercard");
    assert.equal(detectCardType("5500000000000004"), "Mastercard");
    assert.equal(detectCardType("2221000000000009"), "Mastercard");
    assert.equal(detectCardType("2720999999999990"), "Mastercard");
    assert.equal(detectCardType("2220000000000000"), "");
    assert.equal(detectCardType("2721000000000000"), "");
    assert.equal(detectCardType("340000000000009"), "Amex");
    assert.equal(detectCardType("378282246310005"), "Amex");
  });

  it("validates Luhn checksums and card/CVV lengths", () => {
    assert.equal(isValidLuhn("4111111111111111"), true);
    assert.equal(isValidLuhn("4111111111111112"), false);
    assert.equal(getCardNumberLength("Visa"), 16);
    assert.equal(getCardNumberLength("Mastercard"), 16);
    assert.equal(getCardNumberLength("Amex"), 15);
    assert.equal(getCvvLength("Visa"), 3);
    assert.equal(getCvvLength("Mastercard"), 3);
    assert.equal(getCvvLength("Amex"), 4);
  });
});

describe("validation", () => {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const nextYy = String((now.getFullYear() + 1) % 100).padStart(2, "0");
  const prevYy = String((now.getFullYear() + 99) % 100).padStart(2, "0");

  it("accepts valid Visa, Mastercard, and Amex cards and rejects bad Luhn", () => {
    assert.equal(validateCardNumber("4111 1111 1111 1111"), "");
    assert.equal(validateCardNumber("5500 0000 0000 0004"), "");
    assert.equal(validateCardNumber("2221 0000 0000 0009"), "");
    assert.equal(validateCardNumber("3782 8224 6310 005"), "");
    assert.equal(validateCardNumber("4111 1111 1111 1112"), "Invalid card number.");
  });

  it("validates expiry MM/YY and rejects expired cards", () => {
    assert.equal(validateExpiry(`${mm}/${nextYy}`), "");
    assert.equal(validateExpiry(`${mm}/${prevYy}`), "Card has expired.");
    assert.equal(validateExpiry("13/29"), "Enter a valid date in MM/YY format.");
  });

  it("enforces CVV length per card network", () => {
    assert.equal(validateCvv("123", "Visa"), "");
    assert.equal(validateCvv("123", "Mastercard"), "");
    assert.equal(validateCvv("1234", "Amex"), "");
    assert.equal(validateCvv("1234", "Visa"), "CVV must contain 3 digits.");
    assert.equal(validateCvv("123", "Amex"), "CVV must contain 4 digits.");
  });

  it("validates positive amounts and full form payload", () => {
    assert.equal(validateAmount("250.50"), "");
    assert.equal(validateAmount("0"), "Enter an amount greater than zero.");
    assert.equal(validateAmount("-5"), "Enter an amount greater than zero.");
    assert.equal(validateAmount("abc"), "Enter a valid amount.");
    assert.equal(validateName("Jane Doe"), "");

    assert.deepEqual(
      validatePaymentForm({
        cardName: "Jane Doe",
        cardNumber: "4111 1111 1111 1111",
        expiry: `${mm}/${nextYy}`,
        cvv: "123",
        amount: "100",
      }),
      {
        cardName: "",
        cardNumber: "",
        expiry: "",
        cvv: "",
        amount: "",
      }
    );
  });
});

describe("mockGateway", () => {
  it("resolves on success outcome (~2s)", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const restoreRandom = Math.random;
    Math.random = () => 0.3;

    try {
      const promise = processPayment({
        transactionId: "tx-success",
        amount: 100,
        currency: "INR",
      });
      mock.timers.tick(2000);
      const res = await promise;
      assert.equal(res.status, "success");
      assert.equal(res.transactionId, "tx-success");
      assert.equal(res.delayed, false);
    } finally {
      Math.random = restoreRandom;
      mock.timers.reset();
    }
  });

  it("rejects with readable error on failure outcome (~2s)", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const restoreRandom = Math.random;
    Math.random = () => 0.7;

    try {
      const promise = processPayment({ transactionId: "tx-fail" });
      mock.timers.tick(2000);
      await assert.rejects(promise, (err) => {
        assert.equal(err.name, "GatewayError");
        assert.equal(typeof getGatewayErrorMessage(err), "string");
        return true;
      });
    } finally {
      Math.random = restoreRandom;
      mock.timers.reset();
    }
  });

  it("handles delayed response (~8s) and aborts cleanly via AbortSignal", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const restoreRandom = Math.random;
    Math.random = () => 0.9;

    try {
      const controller = new AbortController();
      const abortedPromise = processPayment(
        { transactionId: "tx-abort" },
        controller.signal
      );
      mock.timers.tick(6000);
      controller.abort();

      await assert.rejects(abortedPromise, (err) => {
        assert.equal(err.name, "AbortError");
        return true;
      });

      const preAborted = new AbortController();
      preAborted.abort();
      await assert.rejects(
        () => processPayment({ transactionId: "tx-pre" }, preAborted.signal),
        { name: "AbortError" }
      );

      assert.equal(
        getGatewayErrorMessage(new TypeError("raw internal error")),
        "Unable to process payment right now. Please try again."
      );
    } finally {
      Math.random = restoreRandom;
      mock.timers.reset();
    }
  });
});

describe("paymentSlice idempotency and state", () => {
  it("prevents duplicate transaction entries and updates existing records on retries", () => {
    let state = paymentReducer(undefined, { type: "@@INIT" });
    const txId = "TXN-123";

    state = paymentReducer(state, startPayment({ transactionId: txId }));
    state = paymentReducer(
      state,
      addTransaction({
        id: txId,
        amount: 500,
        currency: "INR",
        status: "processing",
        attemptCount: 1,
        errorMessage: null,
        timestamp: "2026-12-17T10:00:00.000Z",
      })
    );
    state = paymentReducer(
      state,
      addTransaction({
        id: txId,
        amount: 500,
        currency: "INR",
        status: "processing",
        attemptCount: 1,
        timestamp: "2026-12-17T10:00:00.000Z",
      })
    );

    assert.equal(state.transactions.length, 1);

    state = paymentReducer(state, setErrorMessage("Insufficient funds"));
    state = paymentReducer(
      state,
      updateTransaction({
        id: txId,
        status: "failed",
        attemptCount: 1,
        errorMessage: "Insufficient funds",
      })
    );
    state = paymentReducer(state, setPaymentStatus("failed"));

    state = paymentReducer(state, startPayment({ transactionId: txId }));
    assert.equal(state.attemptCount, 2);
    state = paymentReducer(
      state,
      updateTransaction({
        id: txId,
        status: "success",
        attemptCount: 2,
        errorMessage: null,
      })
    );
    state = paymentReducer(state, setPaymentStatus("success"));

    assert.equal(state.transactions.length, 1);
    assert.equal(state.transactions[0].status, "success");
    assert.equal(state.transactions[0].attemptCount, 2);
    assert.equal(state.transactions[0].errorMessage, null);

    state = paymentReducer(state, setSelectedTransaction(txId));
    assert.equal(state.selectedTransactionId, txId);

    state = paymentReducer(state, resetPayment());
    assert.equal(state.status, "idle");
    assert.equal(state.attemptCount, 0);
  });
});
