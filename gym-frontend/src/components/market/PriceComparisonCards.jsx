import { TrendingUp, TrendingDown, Minus } from "lucide-react";

function formatPrice(val) {
  if (!val && val !== 0) return "—";
  return `₹${Number(val).toLocaleString("en-IN")}`;
}

export default function PriceComparisonCards({ priceRange, totalCompetitors }) {
  if (!priceRange) return null;

  const cards = [
    {
      label: "Cheapest",
      value: formatPrice(priceRange.low),
      icon: TrendingDown,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Average",
      value: formatPrice(priceRange.average),
      icon: Minus,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Premium",
      value: formatPrice(priceRange.high),
      icon: TrendingUp,
      color: "text-error",
      bg: "bg-error/10",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="bg-base-100 rounded-xl border border-base-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
              <card.icon size={16} className={card.color} />
            </div>
            <span className="text-xs font-medium text-base-content/50">{card.label}</span>
          </div>
          <p className={`text-lg font-bold ${card.color}`}>{card.value}</p>
          <p className="text-xs text-base-content/40 mt-0.5">per month</p>
        </div>
      ))}
      {totalCompetitors !== undefined && (
        <div className="col-span-3 bg-base-100 rounded-xl border border-base-200 p-3 shadow-sm text-center text-xs text-base-content/50">
          Based on {totalCompetitors} competitor{totalCompetitors !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
