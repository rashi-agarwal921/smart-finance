import { AlertTriangle, Trash2, X } from "lucide-react";
import { formatINR, formatDate } from "../utils/formatters";

function DeleteConfirmModal({ 
  isOpen, 
  transaction, 
  onClose, 
  onConfirm, 
  isDeleting 
}) {
  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div 
        className="card-editorial relative w-full max-w-md p-6 shadow-2xl animate-modal border-rose-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isDeleting}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {/* Warning Icon & Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h3 id="delete-dialog-title" className="text-lg font-bold text-slate-900">
              Delete Transaction?
            </h3>
            <p className="text-xs text-slate-500">
              This action cannot be undone.
            </p>
          </div>
        </div>

        {/* Transaction Summary Card */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {transaction.category}
            </span>
            <span className={`text-sm font-bold tabular-nums ${transaction.type === "income" ? "text-emerald-700" : "text-rose-700"}`}>
              {transaction.type === "income" ? "+" : "-"}{formatINR(transaction.amount)}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 truncate">
            {transaction.description}
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            Date: {formatDate(transaction.date)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 active:scale-[0.98] transition disabled:opacity-50"
          >
            <Trash2 size={15} />
            <span>{isDeleting ? "Deleting..." : "Delete Permanently"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
