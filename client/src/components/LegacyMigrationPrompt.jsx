import { Database, ArrowRight, X, ShieldAlert } from "lucide-react";

function LegacyMigrationPrompt({ count, onClaim, onDismiss, isClaiming }) {
  if (!count || count <= 0) return null;

  return (
    <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4 shadow-xs animate-fade-in text-xs text-blue-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 shrink-0 mt-0.5">
            <Database size={16} />
          </div>
          <div>
            <p className="font-semibold text-slate-900">
              Found {count} existing legacy transaction(s) in your local database
            </p>
            <p className="text-slate-600 mt-0.5 leading-relaxed">
              These records were created prior to user authentication being enabled. Would you like to associate them with your current account?
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:self-center pl-11 sm:pl-0">
          <button
            type="button"
            onClick={onClaim}
            disabled={isClaiming}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
          >
            <span>{isClaiming ? "Migrating..." : `Claim ${count} Record(s)`}</span>
            <ArrowRight size={13} />
          </button>

          <button
            type="button"
            onClick={onDismiss}
            disabled={isClaiming}
            className="text-slate-500 hover:text-slate-800 transition cursor-pointer px-2 py-1"
          >
            Leave Unassigned
          </button>
        </div>
      </div>
    </div>
  );
}

export default LegacyMigrationPrompt;
