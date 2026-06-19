export const MEMBER_STATUSES = ["active", "inactive", "suspended"];

export const MEMBERSHIP_STATUSES = ["active", "expired", "cancelled", "pending"];

export const ATTENDANCE_STATUSES = ["present", "absent", "late"];

export const PAYMENT_STATUSES = ["pending", "pending_verification", "success", "paid", "failed", "rejected", "refunded"];

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
];

export const INVOICE_STATUSES = ["paid", "unpaid", "overdue", "cancelled"];

export const STATUS_STYLES = {
  active: "badge-success",
  inactive: "badge-ghost",
  suspended: "badge-warning",
  expired: "badge-error",
  cancelled: "badge-neutral",
  pending: "badge-warning",
  rejected: "badge-error",
  pending_verification: "badge-info",
  present: "badge-success",
  absent: "badge-error",
  late: "badge-warning",
  success: "badge-success",
  paid: "badge-success",
  failed: "badge-error",
  refunded: "badge-info",
  unpaid: "badge-warning",
  overdue: "badge-error",
};
