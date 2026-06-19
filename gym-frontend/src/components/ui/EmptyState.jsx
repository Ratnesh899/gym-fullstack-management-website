import { Inbox } from "lucide-react";

export default function EmptyState({
  icon: Icon = Inbox,
  title = "No data found",
  description = "There are no records to display yet.",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-base-200 flex items-center justify-center mb-4">
        <Icon size={32} className="text-base-content/40" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold mb-1">{title}</h3>
      <p className="text-sm text-base-content/50 max-w-xs mb-4">{description}</p>
      {action}
    </div>
  );
}
