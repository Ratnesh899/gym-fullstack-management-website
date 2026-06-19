import { useState, useEffect, useRef, useCallback } from "react";
import { Bell } from "lucide-react";
import { getNotifications, markNotificationRead } from "../api/notificationApi";
import { connectSocket, onEvent } from "../services/socket";
import { formatDateTime } from "../utils/formatDateTime";
import { useNavigate } from "react-router-dom";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await getNotifications({ limit: 10, unread: false });
      const list = data?.data || [];
      setNotifications(list);
      setUnreadCount(list.filter((n) => !n.readAt).length);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const socket = connectSocket();
    const cleanup = onEvent("notification_new", (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
    });
    return () => { cleanup?.(); };
  }, [fetchNotifications]);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleMarkRead = async (id, link) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      if (link) navigate(link);
    } catch {
      // silent
    }
  };

  return (
    <div className="dropdown dropdown-end" ref={ref}>
      <button
        className="btn btn-ghost btn-circle relative"
        onClick={() => setOpen(!open)}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 ? (
          <span className="badge badge-error badge-xs absolute -top-1 -right-1 text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <ul className="menu dropdown-content bg-base-200 rounded-box z-50 w-80 p-2 shadow-xl max-h-96 overflow-y-auto mt-3">
          <li className="menu-title">
            <span>Notifications</span>
          </li>
          {notifications.length === 0 ? (
            <li><span className="text-sm opacity-60">No notifications</span></li>
          ) : (
            notifications.map((n) => {
              const ft = formatDateTime(n.createdAt);
              return (
                <li key={n.id}>
                  <button
                    className={`flex flex-col items-start gap-0 ${!n.readAt ? "bg-primary/10" : ""}`}
                    onClick={() => handleMarkRead(n.id, n.link)}
                  >
                    <span className="text-sm font-medium">{n.title}</span>
                    <span className="text-xs opacity-70">{n.message}</span>
                    {ft ? <span className="text-xs opacity-50">{ft.full}</span> : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
