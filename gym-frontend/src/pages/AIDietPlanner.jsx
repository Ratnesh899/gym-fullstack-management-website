import { useState } from "react";
import toast from "react-hot-toast";
import { getDietPlan } from "../services/aiService";
import {
  Sparkles, Apple, Droplets, AlertTriangle, RotateCcw,
  Download, Copy, Check, Dumbbell, Salad, ShoppingCart,
  Pill, Clock, Heart, Footprints, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, Timer,
} from "lucide-react";

const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary", desc: "Desk job, no exercise" },
  { value: "lightly_active", label: "Lightly Active", desc: "1-2 days/week" },
  { value: "moderately_active", label: "Moderately Active", desc: "3-5 days/week" },
  { value: "very_active", label: "Very Active", desc: "6-7 days/week" },
  { value: "athlete", label: "Athlete", desc: "2x/day training" },
];

const GOALS = [
  { value: "fat_loss", label: "Fat Loss", icon: Footprints },
  { value: "muscle_gain", label: "Muscle Gain", icon: Dumbbell },
  { value: "maintain", label: "Weight Maintenance", icon: Heart },
  { value: "recomposition", label: "Body Recomposition", icon: Salad },
  { value: "strength", label: "Strength Gain", icon: Dumbbell },
];

const DIET_TYPES = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegetarian_eggs", label: "Vegetarian + Eggs" },
  { value: "non_vegetarian", label: "Non-Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "mixed", label: "Mixed Diet / Flexitarian" },
];

const BUDGETS = [
  { value: "student", label: "Student Budget", desc: "Low cost staples" },
  { value: "medium", label: "Medium Budget", desc: "Balanced" },
  { value: "premium", label: "Premium Budget", desc: "Paneer, dry fruits, imported" },
];

const FOOD_ITEMS = [
  "Paneer", "Milk", "Curd", "Eggs", "Chicken", "Fish",
  "Soy Chunks", "Peanut Butter", "Oats", "Rice", "Roti",
];

const HEALTH_CONDITIONS = [
  { value: "diabetes", label: "Diabetes" },
  { value: "high_bp", label: "High BP" },
  { value: "thyroid", label: "Thyroid" },
  { value: "none", label: "None" },
];

const MEAL_ICONS = {
  Breakfast: "🌅", Lunch: "☀️", Dinner: "🌙",
  "Pre Workout": "⚡", "Post Workout": "💪", Snacks: "🍿",
};

function formatNum(n) { return n !== undefined && n !== null ? Number(n).toLocaleString("en-IN") : "—"; }

function cn(...classes) { return classes.filter(Boolean).join(" "); }

export default function AIDietPlanner() {
  const [form, setForm] = useState({
    age: "", gender: "male", heightFeet: "", heightInches: "", heightCm: "",
    weightKg: "", activityLevel: "moderately_active", goal: "fat_loss",
    dietType: "vegetarian", mealsPerDay: "4", budget: "medium",
    foodPreferences: [], healthConditions: [],
  });
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [outputExpanded, setOutputExpanded] = useState(true);

  const isConditionNone = form.healthConditions.includes("none");

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    if (name === "heightFeet" || name === "heightInches") {
      const feet = parseFloat(updated.heightFeet) || 0;
      const inches = parseFloat(updated.heightInches) || 0;
      if (feet > 0 || inches > 0) updated.heightCm = Math.round(feet * 30.48 + inches * 2.54);
    }
    if (name === "heightCm" && value) {
      updated.heightFeet = "";
      updated.heightInches = "";
    }
    setForm(updated);
  };

  const toggleFood = (item) => {
    setForm((prev) => ({
      ...prev,
      foodPreferences: prev.foodPreferences.includes(item)
        ? prev.foodPreferences.filter((f) => f !== item)
        : [...prev.foodPreferences, item],
    }));
  };

  const toggleHealth = (cond) => {
    if (cond === "none") {
      setForm({ ...form, healthConditions: ["none"] });
      return;
    }
    setForm((prev) => {
      const next = prev.healthConditions.filter((h) => h !== "none");
      return {
        ...prev,
        healthConditions: next.includes(cond) ? next.filter((h) => h !== cond) : [...next, cond],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.heightCm && !form.heightFeet) return toast.error("Enter your height");
    if (!form.heightCm) {
      const ft = parseFloat(form.heightFeet) || 0;
      const inc = parseFloat(form.heightInches) || 0;
      if (ft === 0 && inc === 0) return toast.error("Enter your height");
    }
    setLoading(true);
    setError("");
    setPlan(null);
    try {
      const response = await getDietPlan(form);
      const planData = response.data || response.plan || response;
      setPlan(planData);
      if (response._fallback) {
        toast.success("Diet plan ready (fallback — AI unavailable)");
      } else if (response._cached) {
        toast.success("Loaded from cache");
      } else {
        toast.success("Diet plan generated");
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyPlan = async () => {
    if (!plan) return;
    const text = [
      "=== DIET PLAN ===",
      plan.dailyTargets && `Calories: ${plan.dailyTargets.calories} | Protein: ${plan.dailyTargets.protein}g | Carbs: ${plan.dailyTargets.carbs}g | Fats: ${plan.dailyTargets.fats}g`,
      "",
      ...(plan.meals || []).map((m) => `${m.meal} (${m.time}): ${m.foods} — ${m.calories} cal`),
      "",
      plan.hydration && `Hydration: ${plan.hydration}`,
      plan.supplements?.length && `Supplements: ${plan.supplements.join(", ")}`,
      plan.shoppingList?.length && `Shopping: ${plan.shoppingList.join(", ")}`,
      plan.disclaimer && `\n${plan.disclaimer}`,
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Copied to clipboard");
    } catch { toast.error("Copy failed"); }
  };

  const downloadPdf = () => {
    const content = window.document.getElementById("diet-plan-output");
    if (!content) return;
    const html = `
      <html><head><style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
        h1 { color: #2563eb; }
        .section { margin: 24px 0; }
        .card { background: #f8fafc; padding: 16px; border-radius: 12px; margin: 8px 0; }
        .macro { display: inline-block; margin-right: 20px; }
        .meal { border-left: 4px solid #2563eb; padding-left: 12px; margin: 12px 0; }
        table { width: 100%; border-collapse: collapse; }
        td, th { padding: 8px; text-align: left; border-bottom: 1px solid #e2e8f0; }
      </style></head><body>
      <h1>AI Diet Plan</h1>
      ${content.innerHTML}
      <p style="margin-top: 32px; font-size: 12px; color: #94a3b8;">${plan?.disclaimer || ""}</p>
      </body></html>
    `;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "diet-plan.html";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as HTML");
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-secondary p-6 sm:p-8 mb-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent_60%)]" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <Sparkles className="text-white" size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">AI Diet Planner</h1>
          </div>
          <p className="text-white/70 text-sm max-w-xl">
            Get a hyper-personalized, science-based diet plan powered by Groq AI.
            Tailored to your body, goals, and budget with Indian foods.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* FORM */}
        <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Personal Info */}
            <div>
              <h3 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-3">Personal Information</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="form-control">
                  <label className="label py-1"><span className="label-text font-medium">Age *</span></label>
                  <input name="age" type="number" value={form.age} onChange={handleChange} className="input input-bordered input-sm" required min="1" max="120" placeholder="25" />
                </div>
                <div className="form-control">
                  <label className="label py-1"><span className="label-text font-medium">Gender *</span></label>
                  <select name="gender" value={form.gender} onChange={handleChange} className="select select-bordered select-sm">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="form-control">
                  <label className="label py-1"><span className="label-text font-medium">Height</span></label>
                  <div className="flex gap-1.5 items-center flex-wrap">
                    <input name="heightFeet" type="number" value={form.heightFeet} onChange={handleChange} placeholder="ft" className="input input-bordered input-sm w-14" min="1" max="8" />
                    <span className="text-xs text-base-content/40">ft</span>
                    <input name="heightInches" type="number" value={form.heightInches} onChange={handleChange} placeholder="in" className="input input-bordered input-sm w-14" min="0" max="11" />
                    <span className="text-xs text-base-content/40">in</span>
                    <span className="text-base-content/20 text-xs">|</span>
                    <input name="heightCm" type="number" value={form.heightCm} onChange={handleChange} placeholder="cm" className="input input-bordered input-sm w-16" min="50" max="300" />
                    <span className="text-xs text-base-content/40">cm</span>
                  </div>
                </div>
                <div className="form-control">
                  <label className="label py-1"><span className="label-text font-medium">Weight (kg) *</span></label>
                  <input name="weightKg" type="number" step="0.1" value={form.weightKg} onChange={handleChange} className="input input-bordered input-sm" required min="10" max="500" placeholder="70" />
                </div>
              </div>
              <div className="form-control mt-3">
                <label className="label py-1"><span className="label-text font-medium">Activity Level *</span></label>
                <select name="activityLevel" value={form.activityLevel} onChange={handleChange} className="select select-bordered select-sm">
                  {ACTIVITY_LEVELS.map((a) => (
                    <option key={a.value} value={a.value}>{a.label} — {a.desc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divider my-2" />

            {/* Goal */}
            <div>
              <h3 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-3">Fitness Goal *</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GOALS.map((g) => (
                  <button key={g.value} type="button" onClick={() => setForm({ ...form, goal: g.value })}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center",
                      form.goal === g.value
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-base-200 hover:border-base-300 text-base-content/60"
                    )}>
                    <g.icon size={18} />
                    <span className="text-[11px] font-medium leading-tight">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="divider my-2" />

            {/* Diet Type */}
            <div>
              <h3 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-3">Diet Type *</h3>
              <div className="grid grid-cols-2 gap-2">
                {DIET_TYPES.map((d) => (
                  <button key={d.value} type="button" onClick={() => setForm({ ...form, dietType: d.value })}
                    className={cn(
                      "px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all text-left",
                      form.dietType === d.value
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-base-200 hover:border-base-300 text-base-content/60"
                    )}>
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <div className="form-control">
                  <label className="label py-1"><span className="label-text font-medium">Meals/Day</span></label>
                  <select name="mealsPerDay" value={form.mealsPerDay} onChange={handleChange} className="select select-bordered select-sm">
                    {[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="form-control col-span-2">
                  <label className="label py-1"><span className="label-text font-medium">Budget</span></label>
                  <select name="budget" value={form.budget} onChange={handleChange} className="select select-bordered select-sm">
                    {BUDGETS.map((b) => (
                      <option key={b.value} value={b.value}>{b.label} — {b.desc}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="divider my-2" />

            {/* Food Preferences */}
            <div>
              <h3 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-3">Food Preferences</h3>
              <div className="flex flex-wrap gap-2">
                {FOOD_ITEMS.map((item) => (
                  <button key={item} type="button" onClick={() => toggleFood(item)}
                    className={cn(
                      "px-3 py-1.5 rounded-full border text-xs font-medium transition-all",
                      form.foodPreferences.includes(item)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-base-300 text-base-content/50 hover:border-base-400"
                    )}>
                    {form.foodPreferences.includes(item) ? "✓ " : ""}{item}
                  </button>
                ))}
              </div>
            </div>

            <div className="divider my-2" />

            {/* Health Conditions */}
            <div>
              <h3 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-3">Health Conditions</h3>
              <div className="flex flex-wrap gap-2">
                {HEALTH_CONDITIONS.map((h) => (
                  <button key={h.value} type="button" onClick={() => toggleHealth(h.value)}
                    className={cn(
                      "px-3 py-1.5 rounded-full border text-xs font-medium transition-all",
                      form.healthConditions.includes(h.value)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-base-300 text-base-content/50 hover:border-base-400"
                    )}>
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full gap-2 mt-4" disabled={loading}>
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <Sparkles size={16} />
              )}
              {loading ? "Generating your diet plan..." : "Generate Diet Plan"}
            </button>
          </form>
        </div>

        {/* OUTPUT */}
        <div className="space-y-4">
          {loading && (
            <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-8 shadow-sm">
              <div className="flex flex-col items-center justify-center py-8">
                <span className="loading loading-spinner loading-lg text-primary mb-4" />
                <div className="space-y-2 w-full max-w-xs">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-4 bg-base-200 rounded animate-pulse" style={{ width: `${60 + i * 15}%` }} />
                  ))}
                </div>
                <p className="mt-4 text-sm text-base-content/50">Generating your personalized diet plan...</p>
              </div>
            </div>
          )}

          {error && !loading && (
            <div role="alert" className="alert alert-error shadow-sm">
              <AlertTriangle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} className="btn btn-ghost btn-xs">Dismiss</button>
            </div>
          )}

          {plan && !loading && (
            <div id="diet-plan-output" className="space-y-4">
              {plan._fallback && (
                <div className="alert alert-warning text-xs shadow-sm">
                  <AlertTriangle size={14} />
                  <span>{plan.note || "Fallback plan — AI was unavailable. Consult a nutritionist for a personalized plan."}</span>
                </div>
              )}
              {/* Macro Cards */}
              {plan.dailyTargets && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider mb-4">Daily Targets</h3>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: "Calories", value: `${formatNum(plan.dailyTargets.calories)} kcal`, color: "text-primary", bg: "bg-primary/10" },
                      { label: "Protein", value: `${formatNum(plan.dailyTargets.protein)}g`, color: "text-success", bg: "bg-success/10" },
                      { label: "Carbs", value: `${formatNum(plan.dailyTargets.carbs)}g`, color: "text-warning", bg: "bg-warning/10" },
                      { label: "Fats", value: `${formatNum(plan.dailyTargets.fats)}g`, color: "text-error", bg: "bg-error/10" },
                    ].map((m) => (
                      <div key={m.label} className="text-center p-3 bg-base-200/50 rounded-xl backdrop-blur">
                        <p className={`text-lg sm:text-xl font-bold ${m.color}`}>{m.value}</p>
                        <p className="text-[10px] text-base-content/40 mt-0.5">{m.label}</p>
                      </div>
                    ))}
                  </div>
                  {plan.macroSplit && (
                    <div className="flex gap-3 mt-3 justify-center text-xs text-base-content/40">
                      <span>Protein: {plan.macroSplit.proteinPct}%</span>
                      <span>Carbs: {plan.macroSplit.carbsPct}%</span>
                      <span>Fats: {plan.macroSplit.fatsPct}%</span>
                    </div>
                  )}
                </div>
              )}

              {/* Meals */}
              {plan.meals?.length > 0 && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider">
                      <Salad size={16} className="inline mr-1.5 text-success" /> Meal Plan
                    </h3>
                    <button onClick={() => setOutputExpanded(!outputExpanded)} className="btn btn-ghost btn-xs btn-square">
                      {outputExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                  {outputExpanded && (
                    <div className="space-y-3">
                      {plan.meals.map((meal, i) => (
                        <div key={i} className="p-4 bg-base-200/50 rounded-xl backdrop-blur border border-base-200/50">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-medium flex items-center gap-1.5 text-sm">
                              {MEAL_ICONS[meal.meal] || "🍽️"} {meal.meal}
                              <span className="text-[10px] text-base-content/40 font-normal">({meal.time})</span>
                            </span>
                            <span className="text-xs text-base-content/50">{meal.calories || "—"} cal</span>
                          </div>
                          <p className="text-sm text-base-content/70 leading-relaxed">{meal.foods}</p>
                          {meal.preparation && (
                            <p className="text-xs text-base-content/40 mt-1.5 italic">💡 {meal.preparation}</p>
                          )}
                          <div className="flex gap-3 mt-2 text-[10px] text-base-content/40">
                            <span>P: {meal.protein || "—"}g</span>
                            <span>C: {meal.carbs || "—"}g</span>
                            <span>F: {meal.fats || "—"}g</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Day Schedule */}
              {plan.sampleDaySchedule && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock size={15} /> Daily Schedule
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {plan.sampleDaySchedule.wakeUp && (
                      <div className="p-2.5 bg-base-200/50 rounded-xl text-center">
                        <p className="text-base-content/40">Wake Up</p>
                        <p className="font-semibold">{plan.sampleDaySchedule.wakeUp}</p>
                      </div>
                    )}
                    {plan.sampleDaySchedule.mealTimes && (
                      <div className="p-2.5 bg-base-200/50 rounded-xl text-center">
                        <p className="text-base-content/40">Meals</p>
                        <p className="font-semibold">{plan.sampleDaySchedule.mealTimes}</p>
                      </div>
                    )}
                    {plan.sampleDaySchedule.workoutTime && (
                      <div className="p-2.5 bg-base-200/50 rounded-xl text-center">
                        <p className="text-base-content/40">Workout</p>
                        <p className="font-semibold">{plan.sampleDaySchedule.workoutTime}</p>
                      </div>
                    )}
                    {plan.sampleDaySchedule.bedTime && (
                      <div className="p-2.5 bg-base-200/50 rounded-xl text-center">
                        <p className="text-base-content/40">Bed Time</p>
                        <p className="font-semibold">{plan.sampleDaySchedule.bedTime}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Budget Alternatives */}
              {plan.budgetAlternatives?.length > 0 && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider mb-3">
                    Budget Friendly Alternatives
                  </h3>
                  <div className="space-y-2">
                    {plan.budgetAlternatives.map((alt, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 bg-base-200/50 rounded-xl text-sm">
                        <span className="line-through text-base-content/40">{alt.ingredient}</span>
                        <span className="text-base-content/20">→</span>
                        <span className="font-medium text-success">{alt.alternative}</span>
                        {alt.savings && <span className="text-[10px] text-success/60 ml-auto">Save {alt.savings}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hydration */}
              {plan.hydration && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-info/10 flex items-center justify-center">
                      <Droplets size={18} className="text-info" />
                    </div>
                    <div>
                      <p className="text-xs text-base-content/40">Hydration Recommendation</p>
                      <p className="font-semibold">{plan.hydration}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Supplements */}
              {plan.supplements?.length > 0 && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Pill size={15} /> Supplements
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {plan.supplements.map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-base-200/50 rounded-full text-xs font-medium backdrop-blur">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Shopping List */}
              {plan.shoppingList?.length > 0 && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-base-content/60 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <ShoppingCart size={15} /> Weekly Shopping List
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {plan.shoppingList.map((item, i) => (
                      <div key={i} className="flex items-center gap-1.5 p-2 bg-base-200/30 rounded-lg text-xs">
                        <CheckCircle2 size={12} className="text-success shrink-0" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Foods to Eat / Avoid */}
              {(plan.foodsToEat?.length > 0 || plan.foodsToAvoid?.length > 0) && (
                <div className="grid grid-cols-2 gap-3">
                  {plan.foodsToEat?.length > 0 && (
                    <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-4 shadow-sm">
                      <h4 className="text-xs font-semibold text-success flex items-center gap-1 mb-2">
                        <CheckCircle2 size={14} /> Foods to Eat
                      </h4>
                      <div className="space-y-1">
                        {plan.foodsToEat.map((f, i) => (
                          <p key={i} className="text-xs text-base-content/70">✓ {f}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {plan.foodsToAvoid?.length > 0 && (
                    <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-4 shadow-sm">
                      <h4 className="text-xs font-semibold text-error flex items-center gap-1 mb-2">
                        <XCircle size={14} /> Foods to Avoid
                      </h4>
                      <div className="space-y-1">
                        {plan.foodsToAvoid.map((f, i) => (
                          <p key={i} className="text-xs text-base-content/70">✗ {f}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Meal Prep Tips */}
              {plan.mealPrepTips && (
                <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-5 shadow-sm">
                  <div className="flex items-start gap-2">
                    <Timer size={16} className="text-warning mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-base-content/60 uppercase tracking-wider mb-1">Meal Prep Tips</p>
                      <p className="text-sm text-base-content/70 leading-relaxed">{plan.mealPrepTips}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              {plan.disclaimer && (
                <div className="alert alert-warning text-xs shadow-sm">
                  <AlertTriangle size={14} />
                  <span>{plan.disclaimer}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={downloadPdf} className="btn btn-outline btn-sm gap-1.5">
                  <Download size={14} /> Download
                </button>
                <button onClick={copyPlan} className="btn btn-outline btn-sm gap-1.5">
                  {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy Plan"}
                </button>
                <button onClick={() => { setPlan(null); setError(""); }} className="btn btn-ghost btn-sm gap-1.5 ml-auto">
                  <RotateCcw size={14} /> Regenerate
                </button>
              </div>
            </div>
          )}

          {!plan && !loading && !error && (
            <div className="bg-base-100/80 backdrop-blur rounded-2xl border border-base-200 p-10 shadow-sm flex flex-col items-center justify-center text-center min-h-[300px]">
              <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4">
                <Apple size={32} className="text-primary/40" />
              </div>
              <p className="text-base-content/50 text-sm max-w-xs">
                Fill in your details and generate a personalized diet plan powered by Groq AI.
              </p>
              <p className="text-xs text-base-content/30 mt-2">Indian foods, gym-focused nutrition, budget-friendly</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
