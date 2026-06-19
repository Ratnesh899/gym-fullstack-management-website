import { Sparkles, AlertTriangle, IndianRupee, Lightbulb, Target } from "lucide-react";

function formatPrice(val) {
  if (!val && val !== 0) return "—";
  return `₹${Number(val).toLocaleString("en-IN")}`;
}

export default function AIRecommendationCard({ analysis, loading }) {
  if (loading) {
    return (
      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
        <div className="flex flex-col items-center justify-center py-6">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="mt-3 text-sm text-base-content/50">Groq AI is analyzing competitor pricing...</p>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const data = analysis.analysis || analysis;
  const suggested = data.suggestedPrices;

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-primary" />
        <h3 className="font-semibold">AI Pricing Recommendation</h3>
        <span className="badge badge-warning badge-xs gap-1 ml-auto">
          <AlertTriangle size={10} /> Estimated by AI
        </span>
      </div>

      {data.competitorsAnalyzed && (
        <p className="text-xs text-base-content/50">
          Analyzed {data.competitorsAnalyzed} competitors
          {data.priceRange && ` — Range: ${formatPrice(data.priceRange.low)} – ${formatPrice(data.priceRange.high)}`}
        </p>
      )}

      {suggested && (
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-center">
            <p className="text-xs text-base-content/50 mb-1">Monthly</p>
            <p className="text-xl font-bold text-primary">{formatPrice(suggested.monthly)}</p>
          </div>
          <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-center">
            <p className="text-xs text-base-content/50 mb-1">Quarterly</p>
            <p className="text-xl font-bold text-primary">{formatPrice(suggested.quarterly)}</p>
          </div>
          <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-center">
            <p className="text-xs text-base-content/50 mb-1">Yearly</p>
            <p className="text-xl font-bold text-primary">{formatPrice(suggested.yearly)}</p>
          </div>
        </div>
      )}

      {suggested?.discountStrategy && (
        <div className="flex items-start gap-2 p-3 bg-success/5 rounded-xl border border-success/10">
          <IndianRupee size={16} className="text-success mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium">Discount Strategy</p>
            <p className="text-xs text-base-content/60 mt-0.5">{suggested.discountStrategy}</p>
          </div>
        </div>
      )}

      {suggested?.premiumPackage && (
        <div className="flex items-start gap-2 p-3 bg-info/5 rounded-xl border border-info/10">
          <Target size={16} className="text-info mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium">Premium Package</p>
            <p className="text-xs text-base-content/60 mt-0.5">{suggested.premiumPackage}</p>
          </div>
        </div>
      )}

      {data.recommendation && (
        <div className="flex items-start gap-2 p-3 bg-warning/5 rounded-xl border border-warning/10">
          <Lightbulb size={16} className="text-warning mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium">Recommendation</p>
            <p className="text-xs text-base-content/60 mt-0.5">{data.recommendation}</p>
          </div>
        </div>
      )}

      {data.marketGaps?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-base-content/50 mb-2">Market Gaps Found</p>
          <div className="flex flex-wrap gap-1.5">
            {data.marketGaps.map((gap, i) => (
              <span key={i} className="badge badge-outline badge-sm">{gap}</span>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[10px] text-base-content/30 pt-1 border-t border-base-200">
        <AlertTriangle size={10} />
        <span>{analysis.disclaimer || "Estimated by AI — based on competitor analysis"}</span>
      </div>
    </div>
  );
}
