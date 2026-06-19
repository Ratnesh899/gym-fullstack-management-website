import { useState } from "react";
import toast from "react-hot-toast";
import { Search, Check, X, Clock } from "lucide-react";
import { useDebounce } from "../../hooks/useDebounce";
import { useEffect } from "react";
import { getMembers } from "../../api/memberApi";

const statusOptions = [
  { value: "present", label: "Present", icon: Check, color: "text-success" },
  { value: "absent", label: "Absent", icon: X, color: "text-error" },
  { value: "late", label: "Late", icon: Clock, color: "text-warning" },
];

export default function AttendanceForm({ date, onMarkAttendance, existingRecords = [], loading }) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("present");
  const [searching, setSearching] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    if (!debouncedSearch.trim()) { setResults([]); return; }
    (async () => {
      setSearching(true);
      try {
        const res = await getMembers({ search: debouncedSearch, limit: 5 });
        const data = res.data.data || res.data || [];
        setResults(data);
      } catch { setResults([]); }
      finally { setSearching(false); }
    })();
  }, [debouncedSearch]);

  const alreadyMarked = selected && existingRecords.some(
    (r) => r.memberId === selected.id && r.date === date
  );

  const handleSubmit = () => {
    if (!selected) return;
    if (alreadyMarked) {
      toast.error("Attendance already marked for this member today");
      return;
    }
    onMarkAttendance({ memberId: selected.id, date, status });
    setSearch("");
    setSelected(null);
    setResults([]);
    setStatus("present");
  };

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-5 shadow-sm">
      <h3 className="font-semibold mb-4">Mark Attendance</h3>

      {selected ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl">
            <div>
              <p className="font-medium">{selected.firstName} {selected.lastName}</p>
              <p className="text-xs text-base-content/50">{selected.email}</p>
            </div>
            <button onClick={() => setSelected(null)} className="btn btn-ghost btn-xs">Change</button>
          </div>

          <div className="flex gap-2">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatus(opt.value)}
                className={`btn btn-sm flex-1 ${status === opt.value ? "btn-primary" : "btn-ghost"}`}
              >
                <opt.icon size={16} className={opt.color} />
                {opt.label}
              </button>
            ))}
          </div>

          {alreadyMarked && (
            <p className="text-xs text-warning">Attendance already marked for today</p>
          )}

          <button onClick={handleSubmit} className="btn btn-primary w-full" disabled={loading || alreadyMarked}>
            {loading ? <span className="loading loading-spinner loading-xs" /> : null}
            Save Attendance
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member..."
            className="input input-bordered w-full pl-9"
          />
          {searching && <span className="absolute right-3 top-1/2 -translate-y-1/2 loading loading-spinner loading-xs" />}
          {results.length > 0 && (
            <div className="absolute top-full mt-1 w-full bg-base-100 rounded-xl border border-base-200 shadow-lg z-10 max-h-48 overflow-y-auto">
              {results.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m)}
                  className="w-full text-left px-4 py-3 hover:bg-base-200 text-sm flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                    {m.firstName?.[0]}{m.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium">{m.firstName} {m.lastName}</p>
                    <p className="text-xs text-base-content/50">{m.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
