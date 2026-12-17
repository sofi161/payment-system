
import {
  detectCardType,
  getCardNumberLength,
  getCvvLength,
} from "./cardUtils";

export const validateName = (name) => {
  const value = name.trim();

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
  const digits = number.replace(/\D/g, "");
  const cardType = detectCardType(digits);

  if (!digits) return "Card number is required.";

  if (!cardType) {
    return "Only Visa, Mastercard and Amex are supported.";
  }

  const requiredLength = getCardNumberLength(cardType);

  if (digits.length !== requiredLength) {
    return `${cardType} card number must contain ${requiredLength} digits.`;
  }

  return "";
};

export const validateExpiry = (expiry) => {
  if (!expiry) return "Expiry date is required.";

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    return "Enter a valid date in MM/YY format.";
  }

  const [month, year] = expiry.split("/").map(Number);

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
  if (!cvv) return "CVV is required.";

  if (!cardType) {
    return "Enter a supported card number first.";
  }

  const requiredLength = getCvvLength(cardType);

  if (!new RegExp(`^\\d{${requiredLength}}$`).test(cvv)) {
    return `CVV must contain ${requiredLength} digits.`;
  }

  return "";
};

export const validateAmount = (amount) => {
  if (!amount) return "Amount is required.";

  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    return "Enter an amount greater than zero.";
  }

  if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
    return "Enter a valid amount (maximum 2 decimal places).";
  }

  if (value > 10000000) {
    return "Amount exceeds the allowed limit.";
  }

  return "";
};
