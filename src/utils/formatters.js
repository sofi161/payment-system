export function formatAmount(amount, currency) {
  if (amount === undefined || amount === null) return "";
  const symbol = currency === "INR" ? "₹" : "$";
  const formatted = Number(amount).toFixed(2);
  return `${symbol}${formatted} (${currency})`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleString();
}

export const STATUS_STYLES = {
  success: {
    label: "Success",
    badgeClass: "bg-green-100 text-green-700",
  },
  failed: {
    label: "Failed",
    badgeClass: "bg-red-100 text-red-700",
  },
  timeout: {
    label: "Timeout",
    badgeClass: "bg-amber-100 text-amber-700",
  },
  processing: {
    label: "Processing",
    badgeClass: "bg-blue-100 text-blue-700",
  },
};
