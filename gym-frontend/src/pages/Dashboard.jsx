import { useState, useEffect } from "react";
import { Users, GraduationCap, Calendar, CreditCard, ClipboardCheck, TrendingUp, Building2, IndianRupee } from "lucide-react";
import StatsCard from "../components/ui/StatsCard";
import MemberGrowthChart from "../components/charts/MemberGrowthChart";
import AttendanceChart from "../components/charts/AttendanceChart";
import PlanDistributionChart from "../components/charts/PlanDistributionChart";
import RevenueChart from "../components/charts/RevenueChart";
import Loader from "../components/ui/Loader";
import ErrorAlert from "../components/ui/ErrorAlert";
import api from "../api/axios";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [marketSummary, setMarketSummary] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchMarketSummary();
  }, []);

  async function fetchStats() {
    setLoading(true);
    setError("");
    try {
      const [membersRes, trainersRes, plansRes, classesRes] = await Promise.all([
        api.get("/members", { params: { limit: 1 } }),
        api.get("/trainers", { params: { limit: 1 } }),
        api.get("/membership-plans", { params: { limit: 1 } }),
        api.get("/classes", { params: { limit: 1 } }),
      ]);

      setStats({
        members: membersRes.data.pagination?.total || membersRes.data.length || 0,
        trainers: trainersRes.data.pagination?.total || trainersRes.data.length || 0,
        plans: plansRes.data.pagination?.total || plansRes.data.length || 0,
        classes: classesRes.data.pagination?.total || classesRes.data.length || 0,
        attendance: 0,
        activeMemberships: 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMarketSummary() {
    try {
      const res = await api.get("/market/summary");
      setMarketSummary(res.data);
    } catch {
      // market not configured — skip
    }
  }

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} onRetry={fetchStats} />;

  const cards = [
    { icon: Users, label: "Total Members", value: stats.members, trend: 12, trendLabel: "vs last month" },
    { icon: GraduationCap, label: "Total Trainers", value: stats.trainers, trend: 5, trendLabel: "vs last month" },
    { icon: Calendar, label: "Total Classes", value: stats.classes, trend: -3, trendLabel: "vs last month" },
    { icon: CreditCard, label: "Active Memberships", value: stats.activeMemberships },
    { icon: ClipboardCheck, label: "Today's Attendance", value: stats.attendance },
    { icon: TrendingUp, label: "Membership Plans", value: stats.plans, trend: 8, trendLabel: "vs last month" },
  ];

  const marketCards = marketSummary ? [
    { icon: Building2, label: "Competitors Tracked", value: marketSummary.totalCompetitors || 0 },
    { icon: IndianRupee, label: "Avg Market Price", value: marketSummary.avgMonthlyPrice ? `₹${Number(marketSummary.avgMonthlyPrice).toLocaleString("en-IN")}` : "—" },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <StatsCard key={card.label} {...card} />
        ))}
      </div>

      {marketCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {marketCards.map((card) => (
            <StatsCard key={card.label} {...card} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MemberGrowthChart />
        <AttendanceChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlanDistributionChart />
        <RevenueChart />
      </div>
    </div>
  );
}
