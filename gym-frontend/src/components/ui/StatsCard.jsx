import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatsCard({ icon: Icon, label, value, trend, trendLabel }) {
  return (
    <div className="stat bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            {Icon && <Icon size={20} className="text-primary" strokeWidth={1.5} />}
          </div>
          <div>
            <div className="stat-title text-xs font-medium text-base-content/60">{label}</div>
            <div className="stat-value text-2xl font-bold mt-0.5">{value ?? "—"}</div>
          </div>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? "text-success" : "text-error"}`}>
            {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      {trendLabel && (
        <div className="stat-desc text-xs text-base-content/40 mt-2">{trendLabel}</div>
      )}
    </div>
  );
}
