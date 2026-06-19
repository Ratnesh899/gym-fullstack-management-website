import { format, parseISO } from "date-fns";

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM dd, yyyy");
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM dd, yyyy h:mm a");
  } catch {
    return dateStr;
  }
}

export function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function fullName(first, last) {
  return [first, last].filter(Boolean).join(" ") || "—";
}

export function getDaysRemaining(endDate) {
  if (!endDate) return null;
  const now = new Date();
  const end = new Date(endDate);
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return diff;
}

export function isExpired(endDate) {
  const days = getDaysRemaining(endDate);
  return days !== null && days <= 0;
}
