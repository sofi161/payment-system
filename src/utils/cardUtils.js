
export const detectCardType = (cardNumber) => {
  const digits = cardNumber.replace(/\D/g, "");

  if (/^4/.test(digits)) return "Visa";

  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) {
    return "Mastercard";
  }

  if (/^3[47]/.test(digits)) return "Amex";

  return "";
};

export const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 19);

  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
};

export const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return digits;
};

export const getCardNumberLength = (cardType) => {
  if (cardType === "Amex") return 15;
  if (cardType === "Visa") return 16;
  if (cardType === "Mastercard") return 16;

  return 0;
};

export const getCvvLength = (cardType) => {
  return cardType === "Amex" ? 4 : 3;
};
