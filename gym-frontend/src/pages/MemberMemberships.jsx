import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus, RefreshCw } from "lucide-react";
import { getMembers } from "../api/memberApi";
import { getPlans } from "../api/planApi";
import { getMemberMemberships, assignPlan, updateMembership } from "../api/membershipApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ErrorAlert from "../components/ui/ErrorAlert";
import StatusBadge from "../components/ui/StatusBadge";
import MembershipForm from "../components/forms/MembershipForm";
import { formatDate, getDaysRemaining, isExpired } from "../utils/helpers";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

export default function MemberMemberships() {
  const [data, setData] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchMembers = useCallback(async () => {
    try {
      const res = await getMembers({ limit: 200 });
      const body = res.data;
      setMembers(Array.isArray(body.data) ? body.data : Array.isArray(body) ? body : []);
    } catch {}
  }, []);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await getPlans({ limit: 100 });
      const body = res.data;
      setPlans(Array.isArray(body.data) ? body.data : Array.isArray(body) ? body : []);
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    if (!selectedMemberId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await getMemberMemberships(selectedMemberId);
      const body = res.data;
      const list = body.data || body || [];
      setData(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedMemberId]);

  useEffect(() => {
    fetchMembers();
    fetchPlans();
  }, [fetchMembers, fetchPlans]);

  useEffect(() => {
    if (selectedMemberId) fetchData();
    else setLoading(false);
  }, [fetchData, selectedMemberId]);

  const columns = useMemo(() => [
    columnHelper.accessor("planId", {
      header: "Plan",
      cell: ({ getValue }) => {
        const p = plans.find((pl) => pl.id === getValue());
        return p ? p.name : "—";
      },
    }),
    columnHelper.accessor("startDate", {
      header: "Start Date",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("endDate", {
      header: "End Date",
      cell: ({ getValue }) => {
        if (!getValue()) return "—";
        const expired = isExpired(getValue());
        return (
          <span className={expired ? "text-error" : ""}>
            {formatDate(getValue())}
          </span>
        );
      },
    }),
    columnHelper.accessor("endDate", {
      header: "Days Left",
      cell: ({ getValue }) => {
        const days = getDaysRemaining(getValue());
        if (days === null) return "—";
        if (days <= 0) return <span className="text-error font-medium">Expired</span>;
        return <span className="font-medium">{days} days</span>;
      },
      id: "daysLeft",
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    }),
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        if (row.original.status === "active") {
          return (
            <button
              onClick={() => handleCancel(row.original)}
              className="btn btn-ghost btn-xs text-error"
            >
              Cancel
            </button>
          );
        }
        return null;
      },
    },
  ], [plans]);

  const handleSearchChange = (val) => {
    setSearch(val);
    const found = members.find(
      (m) =>
        m.firstName?.toLowerCase().includes(val.toLowerCase()) ||
        m.lastName?.toLowerCase().includes(val.toLowerCase()) ||
        m.email?.toLowerCase().includes(val.toLowerCase())
    );
    if (found) {
      setSelectedMemberId(found.id);
    } else if (!val) {
      setSelectedMemberId("");
      setData([]);
    }
  };

  const handleAssign = async (formData) => {
    setSubmitting(true);
    try {
      const payload = { planId: formData.planId };
      if (formData.endDate) payload.endDate = new Date(formData.endDate).toISOString();
      await assignPlan(formData.memberId, payload);
      toast.success("Membership assigned");
      setModalOpen(false);
      setSelectedMemberId(formData.memberId);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (membership) => {
    try {
      await updateMembership(selectedMemberId, membership.id, { status: "cancelled" });
      toast.success("Membership cancelled");
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (error && !data.length) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Member Memberships" description="Assign and manage membership plans">
        <div className="flex items-center gap-2">
          <SearchInput value={search} onChange={handleSearchChange} placeholder="Search member..." />
          <button onClick={() => { fetchMembers(); fetchPlans(); }} className="btn btn-ghost btn-sm">
            <RefreshCw size={16} />
          </button>
          <button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm">
            <Plus size={16} />
            Assign Plan
          </button>
        </div>
      </PageHeader>

      {selectedMemberId && (
        <div className="bg-base-100 rounded-2xl border border-base-200 p-4 shadow-sm">
          <p className="text-sm text-base-content/60 mb-1">Showing memberships for:</p>
          <p className="font-semibold">
            {members.find((m) => m.id === selectedMemberId)?.firstName}{" "}
            {members.find((m) => m.id === selectedMemberId)?.lastName}
          </p>
        </div>
      )}

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          emptyTitle="No memberships found"
          emptyDescription={selectedMemberId ? "This member has no memberships. Assign one!" : "Search for a member to see their memberships."}
          page={1}
          totalPages={1}
          onPageChange={() => {}}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Assign Membership">
        <MembershipForm members={members} plans={plans} onSubmit={handleAssign} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>
    </div>
  );
}
