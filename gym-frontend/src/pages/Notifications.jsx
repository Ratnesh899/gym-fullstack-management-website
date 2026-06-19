import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Bell, CheckCheck, Trash2, RefreshCw, Mail, AlertCircle, Calendar, CreditCard, Dumbbell, ShieldCheck } from "lucide-react";
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from "../api/notificationApi";
import PageHeader from "../components/ui/PageHeader";
import Loader from "../components/ui/Loader";
import { formatDate } from "../utils/helpers";

const typeIcons = { membership: CreditCard, payment: CreditCard, payment_verification: ShieldCheck, class: Calendar, workout: Dumbbell, system: Bell };

export default function Notifications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications({ page, limit: 20 });
      setData(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleMarkRead(id) {
    try { await markAsRead(id); setData((prev) => prev.map((n) => n.id === id ? { ...n, readAt: new Date().toISOString() } : n)); } catch { toast.error("Failed"); }
  }

  async function handleMarkAllRead() {
    try { await markAllAsRead(); setData((prev) => prev.map((n) => ({ ...n, readAt: new Date().toISOString() }))); toast.success("All marked as read"); } catch { toast.error("Failed"); }
  }

  async function handleDelete(id) {
    try { await deleteNotification(id); setData((prev) => prev.filter((n) => n.id !== id)); toast.success("Deleted"); } catch { toast.error("Failed"); }
  }

  return (
    <div>
      <PageHeader title="Notifications" description="Stay updated with gym activities">
        <button onClick={handleMarkAllRead} className="btn btn-ghost btn-sm"><CheckCheck size={16} />Mark All Read</button>
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
      </PageHeader>

      <div className="bg-base-100 rounded-2xl border border-base-200 shadow-sm">
        {loading ? <Loader /> : data.length === 0 ? (
          <div className="text-center py-12"><Bell size={40} className="mx-auto text-base-content/20 mb-3" /><p className="text-base-content/60">No notifications yet</p></div>
        ) : (
          <div className="divide-y divide-base-200">
            {data.map((n) => {
              const Icon = typeIcons[n.type] || Bell;
              const unread = !n.readAt;
              return <div key={n.id} className={`flex items-start gap-4 p-4 ${unread ? "bg-primary/5" : ""}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${unread ? "bg-primary text-primary-content" : "bg-base-200"}`}><Icon size={18} /></div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${unread ? "font-semibold" : ""}`}>{n.title}</p>
                  <p className="text-xs text-base-content/60 mt-0.5">{n.message}</p>
                  <p className="text-xs text-base-content/40 mt-1">{formatDate(n.createdAt)}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {unread && <button onClick={() => handleMarkRead(n.id)} className="btn btn-ghost btn-xs btn-square" title="Mark read"><CheckCheck size={14} /></button>}
                  <button onClick={() => handleDelete(n.id)} className="btn btn-ghost btn-xs btn-square text-error" title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
