import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { formatINR } from "../utils/formatters";
import { PieChart as PieIcon, BarChart3, AlertCircle } from "lucide-react";

// Custom tactile editorial tooltip for Recharts
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label || data.name}
        </p>
        <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
          {formatINR(data.value)}
        </p>
        {data.payload && data.payload.percent !== undefined && (
          <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
            Share: {(data.payload.percent * 100).toFixed(1)}%
          </p>
        )}
      </div>
    );
  }
  return null;
}

function FinanceCharts({ transactions = [] }) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const summaryData = [
    { name: "Income", amount: income, fill: "#059669" }, // emerald-600
    { name: "Expense", amount: expense, fill: "#e11d48" }, // rose-600
  ];

  // Group expenses by category
  const categoryMap = {};
  let totalExpenseForDonut = 0;

  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const category = (t.category || "Uncategorized").trim();
      const val = Number(t.amount || 0);
      categoryMap[category] = (categoryMap[category] || 0) + val;
      totalExpenseForDonut += val;
    });

  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({
    name,
    value,
    percent: totalExpenseForDonut > 0 ? value / totalExpenseForDonut : 0,
  }));

  const PALETTE = [
    "#059669", // Emerald
    "#0284c7", // Sky
    "#6366f1", // Indigo
    "#d97706", // Amber
    "#e11d48", // Rose
    "#8b5cf6", // Purple
    "#0d9488", // Teal
    "#475569", // Slate
  ];

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2" id="analytics">
      {/* Bar Chart Card */}
      <div className="card-editorial relative flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
                <BarChart3 size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Cash Flow Breakdown</h3>
                <p className="text-xs text-slate-500">Total Income vs Total Expense</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-600" /> Income
              </span>
              <span className="flex items-center gap-1.5 text-rose-800 font-medium">
                <span className="h-2 w-2 rounded-full bg-rose-600" /> Expense
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          {income === 0 && expense === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <AlertCircle size={32} className="mb-2 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">No transaction data available yet</p>
              <p className="text-xs text-slate-400 mt-1">Add transactions to visualize cash flow</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="amount" 
                  radius={[6, 6, 0, 0]} 
                  animationDuration={800}
                >
                  {summaryData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Donut Chart Card */}
      <div className="card-editorial relative flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
                <PieIcon size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Expense Distribution</h3>
                <p className="text-xs text-slate-500">Spending breakdown by category</p>
              </div>
            </div>

            {totalExpenseForDonut > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
                {categoryData.length} {categoryData.length === 1 ? "Category" : "Categories"}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          {categoryData.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <AlertCircle size={32} className="mb-2 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">No expenses recorded yet</p>
              <p className="text-xs text-slate-400 mt-1">Add expense entries to view category distribution</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  animationDuration={800}
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={PALETTE[index % PALETTE.length]}
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span className="text-xs text-slate-600 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

export default FinanceCharts;
