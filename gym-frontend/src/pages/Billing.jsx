import { useState, useEffect } from "react";
import { DollarSign, CreditCard, TrendingUp, AlertTriangle, Ban, RefreshCw, ArrowLeftRight } from "lucide-react";
import StatsCard from "../components/ui/StatsCard";
import Loader from "../components/ui/Loader";
import MonthlyRevenueChart from "../components/charts/MonthlyRevenueChart";
import PaymentMethodChart from "../components/charts/PaymentMethodChart";
import {
  getBillingOverview,
  getRecentTransactions,
  getDuePayments,
} from "../api/billingApi";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/helpers";
import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";
import DataTable from "../components/tables/DataTable";

const columnHelper = createColumnHelper();

export default function Billing() {
  const [overview, setOverview] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [duePayments, setDuePayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const [overviewRes, txRes, dueRes] = await Promise.all([
        getBillingOverview(),
        getRecentTransactions({ limit: 5 }),
        getDuePayments({ limit: 5 }),
      ]);
      setOverview(overviewRes?.data || null);
      const txData = txRes?.data?.data || txRes?.data || [];
      setTransactions(Array.isArray(txData) ? txData : []);
      const dueData = dueRes?.data?.data || dueRes?.data || [];
      setDuePayments(Array.isArray(dueData) ? dueData : []);
    } catch (err) {
      setError("Backend payment APIs are not connected yet.");
      setOverview(null);
      setTransactions([]);
      setDuePayments([]);
    } finally {
      setLoading(false);
    }
  }

  const txColumns = useMemo(() => [
    columnHelper.accessor("memberId", { header: "Member", cell: ({ getValue }) => getValue()?.slice(0, 8) || "—" }),
    columnHelper.accessor("amount", { header: "Amount", cell: ({ getValue }) => formatCurrency(getValue()) }),
    columnHelper.accessor("paymentMethod", { header: "Method", cell: ({ getValue }) => <span className="capitalize">{getValue() || "—"}</span> }),
    columnHelper.accessor("paymentDate", { header: "Date", cell: ({ getValue }) => formatDate(getValue()) }),
  ], []);

  const dueColumns = useMemo(() => [
    columnHelper.accessor("memberId", { header: "Member", cell: ({ getValue }) => getValue()?.slice(0, 8) || "—" }),
    columnHelper.accessor("amount", { header: "Amount", cell: ({ getValue }) => formatCurrency(getValue()) }),
    columnHelper.accessor("dueDate", { header: "Due Date", cell: ({ getValue }) => formatDate(getValue()) }),
  ], []);

  if (loading) return <Loader />;

  const cards = [
    { icon: DollarSign, label: "Total Revenue", value: formatCurrency(overview?.totalRevenue || 0), trend: 12, trendLabel: "vs last month" },
    { icon: TrendingUp, label: "Monthly Revenue", value: formatCurrency(overview?.monthlyRevenue || 0) },
    { icon: CreditCard, label: "Today Collection", value: formatCurrency(overview?.todayCollection || 0) },
    { icon: AlertTriangle, label: "Pending Payments", value: overview?.pendingCount || 0 },
    { icon: Ban, label: "Failed Payments", value: overview?.failedCount || 0 },
    { icon: ArrowLeftRight, label: "Refunded Amount", value: formatCurrency(overview?.refundedAmount || 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
          <p className="text-sm text-base-content/60 mt-0.5">Revenue overview and financial analytics</p>
        </div>
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
      </div>

      {error && (
        <div role="alert" className="alert alert-warning mb-4">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={fetchData} className="btn btn-ghost btn-xs">Retry</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => <StatsCard key={card.label} {...card} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyRevenueChart />
        <PaymentMethodChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Recent Transactions</h3>
          <DataTable columns={txColumns} data={transactions} loading={false} emptyTitle="No transactions" emptyDescription="No recent transactions found." />
        </div>
        <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Due Payments</h3>
          <DataTable columns={dueColumns} data={duePayments} loading={false} emptyTitle="All clear" emptyDescription="No due payments." />
        </div>
      </div>
    </div>
  );
}
