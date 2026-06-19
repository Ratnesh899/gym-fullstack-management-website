import { useState } from "react";
import toast from "react-hot-toast";
import { getProgressAnalysis } from "../services/aiService";
import { Sparkles, TrendingUp, AlertTriangle, Target, RotateCcw, CheckCircle2, Lightbulb } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";

const GOALS = [
  { value: "lose_weight", label: "Lose Weight" },
  { value: "gain_muscle", label: "Gain Muscle" },
  { value: "maintain", label: "Maintain" },
  { value: "fat_loss", label: "Fat Loss" },
  { value: "general_fitness", label: "General Fitness" },
];

export default function AIProgressAnalysis() {
  const [form, setForm] = useState({ previousWeightKg: "", currentWeightKg: "", attendanceDays: "", goal: "lose_weight", startDate: "" });
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const data = await getProgressAnalysis(form);
      setAnalysis(data);
      toast.success("Progress analyzed");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="AI Progress Analysis" description="Track and analyze your fitness journey">
        <Sparkles className="text-primary" size={20} />
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Previous Weight (kg) *</span></label>
                <input name="previousWeightKg" type="number" step="0.1" value={form.previousWeightKg} onChange={handleChange} className="input input-bordered" required placeholder="85" />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Current Weight (kg) *</span></label>
                <input name="currentWeightKg" type="number" step="0.1" value={form.currentWeightKg} onChange={handleChange} className="input input-bordered" required placeholder="80" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Attendance (days)</span></label>
                <input name="attendanceDays" type="number" value={form.attendanceDays} onChange={handleChange} className="input input-bordered" placeholder="45" />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Goal</span></label>
                <select name="goal" value={form.goal} onChange={handleChange} className="select select-bordered">
                  {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </div>
            </div>

            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Start Date</span></label>
              <input name="startDate" type="date" value={form.startDate} onChange={handleChange} className="input input-bordered" />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-xs" /> : <Sparkles size={16} />}
              {loading ? "Analyzing..." : "Analyze Progress"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {loading && (
            <div className="bg-base-100 rounded-2xl border border-base-200 p-10 shadow-sm flex flex-col items-center justify-center">
              <span className="loading loading-spinner loading-lg text-primary" />
              <p className="mt-4 text-base-content/50">Groq AI is analyzing your progress...</p>
            </div>
          )}

          {error && !loading && (
            <div role="alert" className="alert alert-error">
              <AlertTriangle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} className="btn btn-ghost btn-xs">Dismiss</button>
            </div>
          )}

          {analysis && !loading && (
            <>
              <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <TrendingUp size={18} className="text-primary" /> Progress Summary
                </h3>
                <p className="text-base-content/70 leading-relaxed">{analysis.summary}</p>

                {analysis.weightChange !== undefined && (
                  <div className="mt-4 p-4 bg-base-200 rounded-xl text-center">
                    <p className="text-sm text-base-content/50">Weight Change</p>
                    <p className={`text-2xl font-bold ${analysis.weightChange < 0 ? "text-success" : "text-error"}`}>
                      {analysis.weightChange > 0 ? "+" : ""}{analysis.weightChange?.toFixed(1)} kg
                    </p>
                  </div>
                )}
              </div>

              {analysis.improvements?.length > 0 && (
                <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-success" /> Improvements
                  </h3>
                  <ul className="space-y-2">
                    {analysis.improvements.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-base-content/70">
                        <span className="text-success mt-0.5">✓</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.suggestions?.length > 0 && (
                <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Lightbulb size={18} className="text-warning" /> Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {analysis.suggestions.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-base-content/70">
                        <span className="text-warning mt-0.5">→</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.motivationMessage && (
                <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Target size={18} className="text-primary" /> Motivation
                  </h3>
                  <p className="text-base-content/70 italic leading-relaxed">"{analysis.motivationMessage}"</p>
                </div>
              )}

              {analysis.nextSteps?.length > 0 && (
                <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
                  <h3 className="font-semibold mb-3">Next Steps</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-base-content/70">
                    {analysis.nextSteps.map((step, i) => <li key={i}>{step}</li>)}
                  </ul>
                </div>
              )}

              <button onClick={() => setAnalysis(null)} className="btn btn-ghost btn-sm gap-2">
                <RotateCcw size={14} /> Start Over
              </button>
            </>
          )}

          {!analysis && !loading && !error && (
            <div className="bg-base-100 rounded-2xl border border-base-200 p-10 shadow-sm flex flex-col items-center justify-center text-center">
              <TrendingUp size={48} className="text-base-content/20 mb-4" />
              <p className="text-base-content/50">Enter your weight history and let Groq AI analyze your fitness progress.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
