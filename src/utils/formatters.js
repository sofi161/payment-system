export function formatAmount(amount, currency) {
  if (amount === undefined || amount === null) return "";
  const symbol = currency === "INR" ? "₹" : "$";
  const formatted = Number(amount).toFixed(2);
  return `${symbol}${formatted} ${currency}`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatFullTimestamp(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleString();
}

export const STATUS_STYLES = {
  success: {
    label: "Success",
    dotClass: "bg-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  failed: {
    label: "Failed",
    dotClass: "bg-rose-600",
    badgeClass: "bg-rose-50 text-rose-700 border border-rose-200",
  },
  timeout: {
    label: "Timeout",
    dotClass: "bg-amber-600",
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  processing: {
    label: "Processing",
    dotClass: "bg-sky-600",
    badgeClass: "bg-sky-50 text-sky-700 border border-sky-200",
  },
};
