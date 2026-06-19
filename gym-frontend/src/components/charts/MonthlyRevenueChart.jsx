import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const defaultData = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15500 },
  { month: "Mar", revenue: 13800 },
  { month: "Apr", revenue: 17200 },
  { month: "May", revenue: 16100 },
  { month: "Jun", revenue: 19500 },
  { month: "Jul", revenue: 18300 },
  { month: "Aug", revenue: 21000 },
  { month: "Sep", revenue: 19800 },
  { month: "Oct", revenue: 22500 },
  { month: "Nov", revenue: 21400 },
  { month: "Dec", revenue: 24800 },
];

export default function MonthlyRevenueChart({ data = [] }) {
  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
      <h3 className="font-semibold mb-1">Monthly Revenue</h3>
      <p className="text-xs text-base-content/50 mb-4">Revenue trend by month</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--fallback-bc, oklch(var(--bc)/0.1))" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--fallback-bc, oklch(var(--bc)/0.3))" />
          <YAxis tick={{ fontSize: 12 }} stroke="var(--fallback-bc, oklch(var(--bc)/0.3))" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid var(--fallback-bc, oklch(var(--bc)/0.1))",
              background: "var(--fallback-b1, oklch(var(--b1)))",
            }}
          />
          <Bar
            dataKey="revenue"
            fill="var(--fallback-s, oklch(var(--s)))"
            radius={[6, 6, 0, 0]}
            barSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
