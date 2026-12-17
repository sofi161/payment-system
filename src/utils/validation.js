
import {
  detectCardType,
  getCardNumberLength,
  getCvvLength,
  isValidLuhn,
} from "./cardUtils.js";

export const validateName = (name) => {
  const value = String(name ?? "").trim();

  if (!value) return "Cardholder name is required.";

  if (value.length < 2) {
    return "Name must contain at least 2 characters.";
  }

  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(value)) {
    return "Please enter a valid name.";
  }

  return "";
};

export const validateCardNumber = (number) => {
  const raw = String(number ?? "").trim();
  const digits = raw.replace(/\D/g, "");

  if (!digits) return "Card number is required.";

  if (/[^\d\s-]/.test(raw)) {
    return "Card number must contain only digits.";
  }

  const cardType = detectCardType(digits);

  if (!cardType) {
    return "Only Visa, Mastercard and Amex are supported.";
  }

  const requiredLength = getCardNumberLength(cardType);

  if (digits.length !== requiredLength) {
    return `${cardType} card number must contain ${requiredLength} digits.`;
  }

  if (!isValidLuhn(digits)) {
    return "Invalid card number.";
  }

  return "";
};

export const validateExpiry = (expiry) => {
  const value = String(expiry ?? "").trim();

  if (!value) return "Expiry date is required.";

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
    return "Enter a valid date in MM/YY format.";
  }

  const [month, year] = value.split("/").map(Number);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear() % 100;

  if (
    year < currentYear ||
    (year === currentYear && month < currentMonth)
  ) {
    return "Card has expired.";
  }

  return "";
};

export const validateCvv = (cvv, cardType) => {
  const value = String(cvv ?? "").trim();

  if (!value) return "CVV is required.";

  if (!cardType) {
    return "Enter a supported card number first.";
  }

  const requiredLength = getCvvLength(cardType);

  if (!new RegExp(`^\\d{${requiredLength}}$`).test(value)) {
    return `CVV must contain ${requiredLength} digits.`;
  }

  return "";
};

export const validateAmount = (amount) => {
  const raw =
    amount === null || amount === undefined ? "" : String(amount).trim();

  if (!raw) return "Amount is required.";

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    return "Enter a valid amount.";
  }

  if (value <= 0) {
    return "Enter an amount greater than zero.";
  }

  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    return "Enter a valid amount (maximum 2 decimal places).";
  }

  if (value > 10000000) {
    return "Amount exceeds the allowed limit.";
  }

  return "";
};

export const validatePaymentForm = (formData = {}) => {
  const cardType = detectCardType(formData.cardNumber);

  return {
    cardName: validateName(formData.cardName),
    cardNumber: validateCardNumber(formData.cardNumber),
    expiry: validateExpiry(formData.expiry),
    cvv: validateCvv(formData.cvv, cardType),
    amount: validateAmount(formData.amount),
  };
};
