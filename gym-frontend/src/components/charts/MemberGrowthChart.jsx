import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", members: 40 },
  { month: "Feb", members: 55 },
  { month: "Mar", members: 48 },
  { month: "Apr", members: 70 },
  { month: "May", members: 65 },
  { month: "Jun", members: 85 },
  { month: "Jul", members: 78 },
  { month: "Aug", members: 95 },
  { month: "Sep", members: 88 },
  { month: "Oct", members: 102 },
  { month: "Nov", members: 98 },
  { month: "Dec", members: 115 },
];

export default function MemberGrowthChart() {
  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
      <h3 className="font-semibold mb-1">Member Growth</h3>
      <p className="text-xs text-base-content/50 mb-4">Monthly new member registrations</p>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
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
          <Line
            type="monotone"
            dataKey="members"
            stroke="var(--fallback-p, oklch(var(--p)))"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "var(--fallback-p, oklch(var(--p)))" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
