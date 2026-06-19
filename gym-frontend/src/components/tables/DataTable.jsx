import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown, Pencil, Trash2 } from "lucide-react";
import { TABLE_ITEMS_PER_PAGE } from "../../constants";
import Loader from "../ui/Loader";
import EmptyState from "../ui/EmptyState";
import Pagination from "../ui/Pagination";

export default function DataTable({
  columns,
  data,
  loading,
  error,
  onEdit,
  onDelete,
  emptyTitle,
  emptyDescription,
  emptyAction,
  page,
  totalPages,
  onPageChange,
}) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const tableColumns = [
    ...columns,
    ...(onEdit || onDelete
      ? [
          {
            id: "actions",
            header: "",
            cell: ({ row }) => (
              <div className="flex justify-end gap-1">
                {onEdit && (
                  <button
                    onClick={() => onEdit(row.original)}
                    className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-primary"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(row.original)}
                    className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-error"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const table = useReactTable({
    data: data || [],
    columns: tableColumns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,
    pageCount: totalPages || 1,
  });

  if (loading) return <Loader />;
  if (error) return <p className="text-error text-center py-8">{error}</p>;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-base-200 bg-base-100">
        <table className="table table-zebra">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="text-xs font-semibold uppercase tracking-wider text-base-content/50 bg-base-200/50"
                    onClick={header.column.getToggleSortingHandler()}
                    style={{ cursor: header.column.getCanSort() ? "pointer" : "default" }}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getCanSort() && (
                        <span className="text-base-content/30">
                          {header.column.getIsSorted() === "asc" ? (
                            <ChevronUp size={14} />
                          ) : header.column.getIsSorted() === "desc" ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronsUpDown size={14} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page || 1}
        totalPages={totalPages || 1}
        onPageChange={onPageChange || (() => {})}
      />
    </div>
  );
}
