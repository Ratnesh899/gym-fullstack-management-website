import { Building2, IndianRupee, TrendingUp, TrendingDown } from "lucide-react";

export default function MarketSummaryCards({ summary, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-base-100 rounded-xl border border-base-200 p-4 shadow-sm animate-pulse">
            <div className="h-8 w-20 bg-base-200 rounded mb-2" />
            <div className="h-4 w-16 bg-base-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!summary) return null;

  const cards = [
    {
      label: "Competitors",
      value: summary.totalCompetitors || 0,
      icon: Building2,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Avg. Monthly Price",
      value: summary.avgMonthlyPrice ? `₹${Number(summary.avgMonthlyPrice).toLocaleString("en-IN")}` : "—",
      icon: IndianRupee,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Cheapest",
      value: summary.cheapestMonthly ? `₹${Number(summary.cheapestMonthly).toLocaleString("en-IN")}` : "—",
      icon: TrendingDown,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Premium",
      value: summary.premiumMonthly ? `₹${Number(summary.premiumMonthly).toLocaleString("en-IN")}` : "—",
      icon: TrendingUp,
      color: "text-error",
      bg: "bg-error/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="bg-base-100 rounded-xl border border-base-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
              <card.icon size={16} className={card.color} />
            </div>
            <span className="text-xs font-medium text-base-content/50">{card.label}</span>
          </div>
          <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
