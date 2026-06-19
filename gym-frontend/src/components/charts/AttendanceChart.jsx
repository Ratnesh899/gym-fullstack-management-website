import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { day: "Mon", checkIns: 42 },
  { day: "Tue", checkIns: 38 },
  { day: "Wed", checkIns: 55 },
  { day: "Thu", checkIns: 48 },
  { day: "Fri", checkIns: 62 },
  { day: "Sat", checkIns: 35 },
  { day: "Sun", checkIns: 20 },
];

export default function AttendanceChart() {
  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
      <h3 className="font-semibold mb-1">Weekly Attendance</h3>
      <p className="text-xs text-base-content/50 mb-4">Check-ins per day this week</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--fallback-bc, oklch(var(--bc)/0.1))" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--fallback-bc, oklch(var(--bc)/0.3))" />
          <YAxis tick={{ fontSize: 12 }} stroke="var(--fallback-bc, oklch(var(--bc)/0.3))" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid var(--fallback-bc, oklch(var(--bc)/0.1))",
              background: "var(--fallback-b1, oklch(var(--b1)))",
            }}
          />
          <Bar
            dataKey="checkIns"
            fill="var(--fallback-p, oklch(var(--p)))"
            radius={[6, 6, 0, 0]}
            barSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
