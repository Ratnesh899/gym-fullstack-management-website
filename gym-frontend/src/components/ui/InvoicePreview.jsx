import { formatDate } from "../../utils/helpers";
import { formatCurrency } from "../../utils/formatCurrency";

export default function InvoicePreview({ invoice }) {
  if (!invoice) return null;

  return (
    <div className="space-y-6">
      <div className="text-center border-b border-base-200 pb-4">
        <h3 className="font-bold text-xl">INVOICE</h3>
        <p className="text-sm text-base-content/50">#{invoice.invoiceNumber || invoice.id?.slice(0, 8).toUpperCase()}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-base-content/50 mb-1">From</p>
          <p className="font-medium">FitFlow Gym</p>
        </div>
        <div className="text-right">
          <p className="text-base-content/50 mb-1">Date</p>
          <p className="font-medium">{formatDate(invoice.invoiceDate || invoice.createdAt)}</p>
        </div>
      </div>

      <div className="text-sm">
        <p className="text-base-content/50 mb-1">Bill To</p>
        <p className="font-medium">{invoice.memberName || "—"}</p>
        {invoice.memberEmail && (
          <p className="text-base-content/50">{invoice.memberEmail}</p>
        )}
      </div>

      <table className="table table-sm">
        <thead>
          <tr>
            <th>Description</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{invoice.planName || "Membership Plan"}</td>
            <td className="text-right">{formatCurrency(invoice.amount)}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex justify-between items-center border-t border-base-200 pt-4">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-bold text-primary">{formatCurrency(invoice.amount || invoice.totalAmount)}</span>
      </div>

      <div className="text-xs text-base-content/40 text-center pt-4 border-t border-base-200">
        <p>Thank you for your business!</p>
        <p>FitFlow Gym Management</p>
      </div>
    </div>
  );
}
