import { formatINR } from "../utils/formatters";

function StatCard({ 
  title, 
  amount = 0, 
  subtitle, 
  badge, 
  icon: Icon, 
  variant = "balance" 
}) {
  const variantStyles = {
    income: {
      border: "border-emerald-200/90",
      iconBg: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      amountColor: "text-emerald-700",
      badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    expense: {
      border: "border-rose-200/90",
      iconBg: "bg-rose-50 text-rose-700 border border-rose-200",
      amountColor: "text-rose-700",
      badgeBg: "bg-rose-50 text-rose-800 border-rose-200",
    },
    balance: {
      border: "border-slate-200",
      iconBg: "bg-slate-100 text-slate-800 border border-slate-200",
      amountColor: "text-slate-900",
      badgeBg: "bg-slate-100 text-slate-800 border-slate-200",
    },
    savings: {
      border: "border-indigo-200/90",
      iconBg: "bg-indigo-50 text-indigo-700 border border-indigo-200",
      amountColor: "text-indigo-800",
      badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    },
  };

  const style = variantStyles[variant] || variantStyles.balance;

  return (
    <div className={`card-editorial relative overflow-hidden p-5 transition-all duration-200 hover:border-slate-300 hover:shadow-xs ${style.border}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </p>
          <h2 className={`mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${style.amountColor}`}>
            {formatINR(amount)}
          </h2>
        </div>

        {Icon && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${style.iconBg}`}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
          {badge && (
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold border ${style.badgeBg}`}>
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default StatCard;
