import { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

function Toast({ message, type = "success", onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const typeConfig = {
    success: {
      icon: CheckCircle2,
      border: "border-emerald-500/30",
      bg: "bg-slate-900/95 text-emerald-300",
      iconColor: "text-emerald-400",
      shadow: "shadow-emerald-500/10",
    },
    error: {
      icon: AlertCircle,
      border: "border-rose-500/30",
      bg: "bg-slate-900/95 text-rose-300",
      iconColor: "text-rose-400",
      shadow: "shadow-rose-500/10",
    },
    info: {
      icon: Info,
      border: "border-blue-500/30",
      bg: "bg-slate-900/95 text-cyan-300",
      iconColor: "text-cyan-400",
      shadow: "shadow-blue-500/10",
    },
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-2xl backdrop-blur-xl animate-fade-in transition-all">
      <div className={`card-3d flex items-center gap-3 ${config.border} ${config.bg} ${config.shadow} p-3 rounded-xl`}>
        <Icon size={20} className={config.iconColor} />
        <span className="text-sm font-medium text-slate-100">{message}</span>
        <button
          onClick={onClose}
          className="ml-2 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
          aria-label="Dismiss notification"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export default Toast;
