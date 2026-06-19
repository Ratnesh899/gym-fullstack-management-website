const defaultStyles = {
  active: "badge-success",
  inactive: "badge-ghost",
  expired: "badge-error",
  cancelled: "badge-neutral",
  pending: "badge-warning",
  present: "badge-success",
  absent: "badge-error",
  late: "badge-warning",
  success: "badge-success",
  paid: "badge-success",
  rejected: "badge-error",
  failed: "badge-error",
  refunded: "badge-info",
  unpaid: "badge-warning",
  overdue: "badge-error",
  checked_in: "badge-info",
  checked_out: "badge-ghost",
  suspended: "badge-warning",
};

export default function Badge({ status, className = "" }) {
  const s = (status || "").toLowerCase().replace(/\s+/g, "_");
  const style = defaultStyles[s] || "badge-ghost";

  return (
    <span className={`badge ${style} badge-sm capitalize font-medium ${className}`}>
      {status || "unknown"}
    </span>
  );
}
