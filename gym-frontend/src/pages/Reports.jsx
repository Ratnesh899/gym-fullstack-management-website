import { useState } from "react";
import { Download, FileText, Users, Calendar, CreditCard, TrendingUp } from "lucide-react";
import { exportCsv } from "../utils/exportCsv";
import { getMembers } from "../api/memberApi";
import { getTrainers } from "../api/trainerApi";
import { getPlans } from "../api/planApi";
import toast from "react-hot-toast";

const reportTypes = [
  { id: "members", label: "Members Report", icon: Users, description: "All members with contact info and status" },
  { id: "trainers", label: "Trainers Report", icon: Users, description: "All trainers and their specializations" },
  { id: "plans", label: "Membership Plans", icon: CreditCard, description: "All plans with pricing and duration" },
  { id: "attendance", label: "Attendance Report", icon: Calendar, description: "Attendance records by date range" },
  { id: "revenue", label: "Revenue Report", icon: TrendingUp, description: "Revenue summary by period" },
];

export default function Reports() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(null);

  async function handleExport(reportId) {
    setLoading(reportId);
    try {
      let data = [];
      let filename = `${reportId}-report.csv`;

      switch (reportId) {
        case "members": {
          const res = await getMembers({ limit: 1000 });
          const list = res.data.data || res.data || [];
          data = (Array.isArray(list) ? list : []).map((m) => ({
            Name: `${m.firstName || ""} ${m.lastName || ""}`.trim(),
            Email: m.email || "",
            Phone: m.phone || "",
            Gender: m.gender || "",
            Status: m.status || "",
            Joined: m.joinDate || "",
          }));
          break;
        }
        case "trainers": {
          const res = await getTrainers({ limit: 1000 });
          const list = res.data.data || res.data || [];
          data = (Array.isArray(list) ? list : []).map((t) => ({
            Name: `${t.firstName || ""} ${t.lastName || ""}`.trim(),
            Email: t.email || "",
            Phone: t.phone || "",
            Specialization: t.specialization || "",
            Salary: t.salary || "",
          }));
          break;
        }
        case "plans": {
          const res = await getPlans({ limit: 100 });
          const list = res.data.data || res.data || [];
          data = (Array.isArray(list) ? list : []).map((p) => ({
            Name: p.name || "",
            Duration: `${p.durationDays || 0} days`,
            Price: p.price || 0,
            Description: p.description || "",
          }));
          break;
        }
        case "attendance": {
          toast("Attendance export will be available when backend attendance API supports date range.", { icon: "ℹ️" });
          setLoading(null);
          return;
        }
        case "revenue": {
          toast("Revenue export will be available when backend revenue API is ready.", { icon: "ℹ️" });
          setLoading(null);
          return;
        }
        default:
          return;
      }

      exportCsv(data, filename);
      toast.success(`${reportTypes.find((r) => r.id === reportId)?.label} exported`);
    } catch (err) {
      toast.error(err.message || "Export failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-base-content/60 mt-0.5">Export gym data as CSV reports</p>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
        <h3 className="font-semibold mb-2">Date Range (optional)</h3>
        <div className="flex items-center gap-3">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input input-bordered input-sm" />
          <span className="text-base-content/50">to</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input input-bordered input-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((report) => (
          <div key={report.id} className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <report.icon size={20} className="text-primary" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{report.label}</h3>
                <p className="text-xs text-base-content/50 mt-0.5">{report.description}</p>
              </div>
            </div>
            <button
              onClick={() => handleExport(report.id)}
              disabled={loading === report.id}
              className="btn btn-primary btn-sm w-full mt-4"
            >
              {loading === report.id ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Download size={16} />
              )}
              Export CSV
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
