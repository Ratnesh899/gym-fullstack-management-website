import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "var(--fallback-p, oklch(var(--p)))",
  "var(--fallback-s, oklch(var(--s)))",
  "var(--fallback-a, oklch(var(--a)))",
  "var(--fallback-bc, oklch(var(--bc)/0.3))",
];

export default function MembershipDistributionChart({ data = [] }) {
  const chartData = data.length > 0 ? data : [
    { name: "Monthly", value: 45 },
    { name: "Quarterly", value: 25 },
    { name: "Yearly", value: 20 },
    { name: "Weekly", value: 10 },
  ];

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
      <h3 className="font-semibold mb-1">Membership Distribution</h3>
      <p className="text-xs text-base-content/50 mb-4">Plan type distribution</p>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={4}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid var(--fallback-bc, oklch(var(--bc)/0.1))",
              background: "var(--fallback-b1, oklch(var(--b1)))",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => (
              <span className="text-sm text-base-content/70">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
