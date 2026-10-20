import { Calendar, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { formatINR, safeDate } from "../utils/formatters";

function MonthlySummary({ transactions = [] }) {
  const now = new Date();
  const currentMonthName = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Safely filter transactions belonging to current calendar month
  const currentMonthTransactions = transactions.filter((t) => {
    const d = safeDate(t.date || t.createdAt);
    if (!d) return false;
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const monthIncome = currentMonthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const monthExpense = currentMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const monthSavings = monthIncome - monthExpense;
  const savingsRate = monthIncome > 0 ? Math.max(0, Math.round((monthSavings / monthIncome) * 100)) : 0;

  return (
    <div className="card-editorial mt-8 p-6" id="monthly">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
            <Calendar size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Monthly Financial Health</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                {currentMonthName}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Aggregated income, expenditure, and net savings for {currentMonthName}
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          <span className="font-semibold text-slate-900">{currentMonthTransactions.length}</span> {currentMonthTransactions.length === 1 ? "entry" : "entries"} recorded this month
        </div>
      </div>

      {/* 3 Metric Pills */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Month Income */}
        <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/50 p-4">
          <div className="flex items-center justify-between text-xs text-emerald-800 font-medium">
            <span>Monthly Income</span>
            <TrendingUp size={16} />
          </div>
          <p className="mt-2 text-xl font-extrabold text-emerald-800 tabular-nums">
            {formatINR(monthIncome)}
          </p>
        </div>

        {/* Month Expense */}
        <div className="rounded-xl border border-rose-200/90 bg-rose-50/50 p-4">
          <div className="flex items-center justify-between text-xs text-rose-800 font-medium">
            <span>Monthly Expenses</span>
            <TrendingDown size={16} />
          </div>
          <p className="mt-2 text-xl font-extrabold text-rose-800 tabular-nums">
            {formatINR(monthExpense)}
          </p>
        </div>

        {/* Month Net Savings */}
        <div className="rounded-xl border border-indigo-200/90 bg-indigo-50/50 p-4">
          <div className="flex items-center justify-between text-xs text-indigo-800 font-medium">
            <span>Net Monthly Savings</span>
            <PiggyBank size={16} />
          </div>
          <p className={`mt-2 text-xl font-extrabold tabular-nums ${monthSavings >= 0 ? "text-indigo-900" : "text-rose-800"}`}>
            {monthSavings >= 0 ? "+" : ""}{formatINR(monthSavings)}
          </p>
        </div>
      </div>

      {/* Savings Rate Progress */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600 font-medium">Savings Rate:</span>
          <span className="font-bold text-slate-900 tabular-nums">{savingsRate}% of earnings retained</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, savingsRate))}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default MonthlySummary;
