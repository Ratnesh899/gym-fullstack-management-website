const statusStyles = {
  active: "badge-success",
  inactive: "badge-ghost",
  expired: "badge-error",
  cancelled: "badge-warning",
  "checked-in": "badge-info",
  "checked-out": "badge-ghost",
};

export default function StatusBadge({ status }) {
  const s = (status || "").toLowerCase();
  const style = statusStyles[s] || "badge-ghost";

  return (
    <span className={`badge ${style} badge-sm capitalize font-medium`}>
      {s || "unknown"}
    </span>
  );
}
