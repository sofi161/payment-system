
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
    w-full h-12 px-3 rounded-lg border outline-none
    transition-colors
    ${
      errors[field]
        ? "border-red-500 focus:ring-2 focus:ring-red-100"
        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    }
  `;

  const renderError = (field) => (
    errors[field] && (
      <p
        id={`${field}-error`}
        className="text-xs text-red-500 mt-1"
        role="alert"
      >
        {errors[field]}
      </p>
    )
  );

  return (
    <div className="w-full max-w-xl mx-auto bg-white rounded-xl p-5 sm:p-7 shadow-sm">

      <CardPreview
        cardName={formData.cardName}
        cardNumber={formData.cardNumber}
        expiry={formData.expiry}
        cardType={cardType}
      />

      <form onSubmit={handleSubmit} noValidate>

        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Card Details
        </h2>

        {/* Cardholder Name */}
        <div className="mb-5">
          <label htmlFor="cardName"
            className="block text-sm font-semibold mb-2">
            Name on card
          </label>

          <input
            id="cardName"
            name="cardName"
            type="text"
            autoComplete="cc-name"
            placeholder="Enter cardholder name"
            value={formData.cardName}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClass("cardName")}
            aria-invalid={!!errors.cardName}
            aria-describedby="cardName-error"
          />

          {renderError("cardName")}
        </div>

        {/* Card Number */}
        <div className="mb-5">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="cardNumber"
              className="text-sm font-semibold">
              Card number
            </label>

            {cardType && (
              <span className="text-xs font-bold text-blue-600">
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
            maxLength={23}
            className={inputClass("cardNumber")}
            aria-invalid={!!errors.cardNumber}
            aria-describedby="cardNumber-error"
          />

          {renderError("cardNumber")}
        </div>

        {/* Expiry + CVV */}
        <div className="grid grid-cols-2 gap-4 mb-5">

          <div>
            <label htmlFor="expiry"
              className="block text-sm font-semibold mb-2">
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
              className={inputClass("expiry")}
              aria-invalid={!!errors.expiry}
              aria-describedby="expiry-error"
            />

            {renderError("expiry")}
          </div>

          <div>
            <label htmlFor="cvv"
              className="block text-sm font-semibold mb-2">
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
              className={inputClass("cvv")}
              aria-invalid={!!errors.cvv}
              aria-describedby="cvv-error"
            />

            {renderError("cvv")}
          </div>
        </div>

        {/* Amount */}
        <div className="mb-6">
          <label htmlFor="amount"
            className="block text-sm font-semibold mb-2">
            Payment amount
          </label>

          <div className="flex gap-2">
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="h-12 border border-gray-300 rounded-lg px-3 bg-white"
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
              placeholder="Enter amount"
              value={formData.amount}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("amount")}
              aria-invalid={!!errors.amount}
              aria-describedby="amount-error"
            />
          </div>

          {renderError("amount")}
        </div>

        {/* Pay Button */}
        <button
          type="submit"
          disabled={!isFormValid || isProcessing}
          className="
            w-full h-12 rounded-lg font-semibold text-white
            transition-all
            disabled:bg-gray-300 disabled:cursor-not-allowed
            bg-blue-600 hover:bg-blue-700
          "
        >
          {isProcessing
            ? "Processing..."
            : `Pay ${formData.currency === "INR" ? "₹" : "$"}${formData.amount || "0.00"}`}
        </button>

      </form>
    </div>
  );
}
