import { useState, useEffect } from "react";
import { User, X, ArrowRight, ShieldAlert } from "lucide-react";

function GuestBannerToast({ onCreateAccount }) {
  const [isDismissed, setIsDismissed] = useState(true);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("smart_finance_guest_toast_dismissed");
    if (!dismissed) {
      setIsDismissed(false);
    }
  }, []);

  function handleDismiss() {
    sessionStorage.setItem("smart_finance_guest_toast_dismissed", "true");
    setIsDismissed(true);
  }

  if (isDismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 max-w-md w-[calc(100%-3rem)] animate-fade-in">
      <div className="rounded-xl border border-amber-200 bg-amber-50/95 p-4 shadow-lg backdrop-blur-md">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-800 shrink-0">
            <User size={16} />
          </div>

          <div className="flex-1">
            <p className="text-xs font-medium text-amber-900 leading-relaxed">
              You're using Smart Finance as a guest. Your data may not be saved permanently. Create an account to securely save and access your transactions.
            </p>

            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={onCreateAccount}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-amber-900 transition cursor-pointer"
              >
                <span>Create Account</span>
                <ArrowRight size={13} />
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs font-medium text-amber-800 hover:text-amber-950 transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-amber-700 hover:text-amber-900 p-0.5 rounded transition cursor-pointer"
            aria-label="Dismiss guest notification"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default GuestBannerToast;
