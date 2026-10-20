/**
 * Utility helpers for Indian Rupee currency and safe Date formatting
 */

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return "₹" + new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num);
}

export function safeDate(dateVal) {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDate(dateVal) {
  const d = safeDate(dateVal);
  if (!d) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateInput(dateVal) {
  const d = safeDate(dateVal);
  if (!d) return new Date().toISOString().split("T")[0];
  return d.toISOString().split("T")[0];
}

export function isCurrentMonth(dateVal) {
  const d = safeDate(dateVal);
  if (!d) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}
