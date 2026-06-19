import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { LogOut, RefreshCw } from "lucide-react";
import { checkIn, checkOut, getMemberAttendance } from "../api/attendanceApi";
import { getMembers } from "../api/memberApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import ErrorAlert from "../components/ui/ErrorAlert";
import CheckInForm from "../components/forms/CheckInForm";
import { formatDateTime } from "../utils/helpers";
import StatusBadge from "../components/ui/StatusBadge";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

export default function Attendance() {
  const [data, setData] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkingOutId, setCheckingOutId] = useState(null);

  const fetchAllMembers = useCallback(async () => {
    try {
      const res = await getMembers({ limit: 200 });
      const body = res.data;
      const list = body.data || body || [];
      setMembers(Array.isArray(list) ? list : []);
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const searchedMember = members.find(
        (m) =>
          m.firstName?.toLowerCase().includes(search.toLowerCase()) ||
          m.lastName?.toLowerCase().includes(search.toLowerCase()) ||
          m.email?.toLowerCase().includes(search.toLowerCase())
      );

      if (searchedMember) {
        const res = await getMemberAttendance(searchedMember.id, { page, limit: 10 });
        const body = res.data;
        if (body.data) {
          setData(body.data);
          setTotalPages(body.pagination?.totalPages || 1);
        } else if (Array.isArray(body)) {
          setData(body);
          setTotalPages(1);
        } else {
          setData([]);
          setTotalPages(1);
        }
      } else if (!search) {
        setData([]);
        setTotalPages(1);
      } else {
        setData([]);
        setTotalPages(1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, members]);

  useEffect(() => {
    fetchAllMembers();
  }, [fetchAllMembers]);

  useEffect(() => {
    if (members.length > 0) fetchData();
  }, [fetchData, members.length]);

  const columns = useMemo(() => [
    columnHelper.accessor("memberId", {
      header: "Member",
      cell: ({ getValue }) => {
        const m = members.find((mm) => mm.id === getValue());
        return m ? `${m.firstName} ${m.lastName}` : getValue()?.slice(0, 8) || "—";
      },
    }),
    columnHelper.accessor("checkIn", {
      header: "Check In",
      cell: ({ getValue }) => formatDateTime(getValue()),
    }),
    columnHelper.accessor("checkOut", {
      header: "Check Out",
      cell: ({ getValue }) => {
        if (!getValue()) return <StatusBadge status="checked-in" />;
        return formatDateTime(getValue());
      },
    }),
    columnHelper.accessor("date", {
      header: "Date",
      cell: ({ getValue }) => getValue() || "—",
    }),
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        if (row.original.checkOut) return null;
        return (
          <button
            onClick={() => handleCheckOut(row.original.id)}
            className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-warning"
            disabled={checkingOutId === row.original.id}
            title="Check Out"
          >
            {checkingOutId === row.original.id ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <LogOut size={15} />
            )}
          </button>
        );
      },
    },
  ], [members, checkingOutId]);

  const handleCheckIn = async (memberId) => {
    setCheckingIn(true);
    try {
      await checkIn({ memberId });
      toast.success("Check-in successful");
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async (id) => {
    setCheckingOutId(id);
    try {
      await checkOut(id);
      toast.success("Check-out successful");
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCheckingOutId(null);
    }
  };

  if (error && !data.length) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" description="Track member check-ins and check-outs">
        <button onClick={() => { fetchAllMembers(); fetchData(); }} className="btn btn-ghost btn-sm">
          <RefreshCw size={16} />
          Refresh
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <CheckInForm onCheckIn={handleCheckIn} loading={checkingIn} />
        </div>

        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Attendance Records</h3>
              <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search member..." />
            </div>
            <DataTable
              columns={columns}
              data={data}
              loading={loading}
              emptyTitle="No attendance records"
              emptyDescription="Search a member or check someone in to see records."
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
