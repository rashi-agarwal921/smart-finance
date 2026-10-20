import { Database, CheckCircle2, X, AlertCircle, ArrowRight } from "lucide-react";
import { formatINR } from "../utils/formatters";

function ImportGuestModal({ 
  isOpen, 
  guestTransactions = [], 
  onConfirm, 
  onSkip, 
  isImporting,
  error 
}) {
  if (!isOpen || guestTransactions.length === 0) return null;

  const totalAmount = guestTransactions.reduce(
    (sum, t) => sum + Number(t.amount || 0), 
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div 
        className="card-editorial relative w-full max-w-md overflow-hidden bg-white p-6 shadow-xl animate-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-dialog-title"
      >
        <button
          onClick={onSkip}
          disabled={isImporting}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          aria-label="Close dialog"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Database size={20} />
          </div>
          <div>
            <h3 id="import-dialog-title" className="text-base font-bold text-slate-900">
              Import Guest Transactions?
            </h3>
            <p className="text-xs text-slate-500">
              Transfer offline session records to your permanent account
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
            <AlertCircle size={14} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Snapshot of guest data */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Found Guest Ledger:</span>
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              {guestTransactions.length} {guestTransactions.length === 1 ? "record" : "records"}
            </span>
          </div>

          <div className="mt-3 max-h-36 overflow-y-auto space-y-1.5 pr-1 text-xs">
            {guestTransactions.slice(0, 4).map((t, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-none">
                <span className="text-slate-700 truncate max-w-[200px]">{t.description || t.category}</span>
                <span className={`font-semibold tabular-nums ${t.type === "income" ? "text-emerald-700" : "text-slate-900"}`}>
                  {t.type === "income" ? "+" : "-"}{formatINR(t.amount)}
                </span>
              </div>
            ))}
            {guestTransactions.length > 4 && (
              <p className="text-[11px] text-slate-400 italic text-center pt-1">
                + {guestTransactions.length - 4} more transactions
              </p>
            )}
          </div>
        </div>

        <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
          Importing will save these transactions to your account in MongoDB. Your browser's local guest storage will only be cleared after a successful sync.
        </p>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onSkip}
            disabled={isImporting}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Skip for Now
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isImporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
          >
            <span>{isImporting ? "Importing Records..." : `Import ${guestTransactions.length} Transaction(s)`}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportGuestModal;
