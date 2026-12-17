import { useState } from "react";

import CardPreview from "./CardPreview";

import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  getCardNumberLength,
  getCvvLength,
} from "../../utils/cardUtils";

import {
  validateName,
  validateCardNumber,
  validateExpiry,
  validateCvv,
  validateAmount,
} from "../../utils/validation";

export default function PaymentForm({
  onPay,
  isProcessing = false,
}) {
  const [formData, setFormData] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    amount: "",
    currency: "INR",
  });

  const [touched, setTouched] = useState({});

  const cardType = detectCardType(formData.cardNumber);

  const validators = {
    cardName: validateName(formData.cardName),
    cardNumber: validateCardNumber(formData.cardNumber),
    expiry: validateExpiry(formData.expiry),
    cvv: validateCvv(formData.cvv, cardType),
    amount: validateAmount(formData.amount),
  };

  const errors = Object.fromEntries(
    Object.entries(validators).map(([key, error]) => [
      key,
      touched[key] ? error : "",
    ])
  );

  const isFormValid = Object.values(validators).every(
    (error) => error === ""
  );

  const updateField = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    switch (name) {
      case "cardName":
        updateField(name, value.slice(0, 60));
        break;

      case "cardNumber": {
        const formatted = formatCardNumber(value);
        const digits = formatted.replace(/\D/g, "");
        const type = detectCardType(digits);
        const maxLength = getCardNumberLength(type);

        const limited = maxLength
          ? formatCardNumber(digits.slice(0, maxLength))
          : formatted;

        updateField(name, limited);

        // Revalidate CVV when card type changes
        if (type !== cardType) {
          setTouched((prev) => ({
            ...prev,
            cvv: true,
          }));
        }

        break;
      }

      case "expiry":
        updateField(name, formatExpiry(value));
        break;

      case "cvv": {
        const digits = value.replace(/\D/g, "");
        updateField(
          name,
          digits.slice(0, getCvvLength(cardType))
        );
        break;
      }

      case "amount": {
        // Allow only valid decimal input, with max 2 decimal places.
        if (/^\d*\.?\d{0,2}$/.test(value)) {
          updateField(name, value);
        }
        break;
      }

      case "currency":
        updateField(name, value);
        break;

      default:
        break;
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isFormValid || isProcessing) return;

    onPay({
      cardName: formData.cardName.trim(),
      cardNumber: formData.cardNumber.replace(/\s/g, ""),
      expiry: formData.expiry,
      cvv: formData.cvv,
      amount: Number(formData.amount),
      currency: formData.currency,
    });
  };

  const inputClass = (field) => `
    w-full min-w-0 h-10 px-3 text-sm text-slate-900 placeholder:text-slate-400
    rounded-md border bg-white outline-none transition-colors
    disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed
    ${
      errors[field]
        ? "border-rose-500 focus:ring-2 focus:ring-rose-500/15"
        : "border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
    }
  `;

  const renderError = (field) =>
    errors[field] && (
      <p
        id={`${field}-error`}
        className="text-xs text-rose-600 mt-1"
        role="alert"
      >
        {errors[field]}
      </p>
    );

  return (
    <section
      aria-labelledby="payment-form-heading"
      className="w-full bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="mb-5 pb-4 border-b border-slate-100">
        <h2
          id="payment-form-heading"
          className="text-base font-semibold text-slate-900"
        >
          Payment details
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          All card inputs are validated client-side before submission.
        </p>
      </div>

      <CardPreview
        cardName={formData.cardName}
        cardNumber={formData.cardNumber}
        expiry={formData.expiry}
        cardType={cardType}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="cardName"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Name on card
          </label>

          <input
            id="cardName"
            name="cardName"
            type="text"
            autoComplete="cc-name"
            placeholder="Jane Doe"
            value={formData.cardName}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isProcessing}
            className={inputClass("cardName")}
            aria-invalid={!!errors.cardName}
            aria-describedby={errors.cardName ? "cardName-error" : undefined}
          />

          {renderError("cardName")}
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="cardNumber"
              className="text-xs font-medium text-slate-700"
            >
              Card number
            </label>

            {cardType && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                {cardType}
              </span>
            )}
          </div>

          <input
            id="cardNumber"
            name="cardNumber"
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            value={formData.cardNumber}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isProcessing}
            maxLength={23}
            className={`${inputClass("cardNumber")} font-mono`}
            aria-invalid={!!errors.cardNumber}
            aria-describedby={errors.cardNumber ? "cardNumber-error" : undefined}
          />

          {renderError("cardNumber")}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="expiry"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Expiry date
            </label>

            <input
              id="expiry"
              name="expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              maxLength={5}
              value={formData.expiry}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isProcessing}
              className={`${inputClass("expiry")} font-mono`}
              aria-invalid={!!errors.expiry}
              aria-describedby={errors.expiry ? "expiry-error" : undefined}
            />

            {renderError("expiry")}
          </div>

          <div>
            <label
              htmlFor="cvv"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Security code (CVV)
            </label>

            <input
              id="cvv"
              name="cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={cardType === "Amex" ? "4 digits" : "3 digits"}
              maxLength={4}
              value={formData.cvv}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isProcessing}
              className={`${inputClass("cvv")} font-mono`}
              aria-invalid={!!errors.cvv}
              aria-describedby={errors.cvv ? "cvv-error" : undefined}
            />

            {renderError("cvv")}
          </div>
        </div>

        <div>
          <label
            htmlFor="amount"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Payment amount
          </label>

          <div className="flex gap-2">
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              disabled={isProcessing}
              className="h-10 shrink-0 text-sm text-slate-900 border border-slate-300 rounded-md px-2.5 bg-white outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
              aria-label="Select currency"
            >
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
            </select>

            <input
              id="amount"
              name="amount"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isProcessing}
              className={inputClass("amount")}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? "amount-error" : undefined}
            />
          </div>

          {renderError("amount")}
        </div>

        <button
          type="submit"
          disabled={!isFormValid || isProcessing}
          className="
            w-full h-11 mt-2 rounded-md text-sm font-medium text-white
            transition-colors cursor-pointer
            bg-slate-900 hover:bg-slate-800
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2
            disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed
          "
        >
          {isProcessing
            ? "Processing payment..."
            : `Pay ${formData.currency === "INR" ? "₹" : "$"}${formData.amount || "0.00"}`}
        </button>
      </form>
    </section>
  );
}
