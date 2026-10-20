import { 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  ArrowUpRight, 
  X, 
  Coffee, 
  ShoppingBag, 
  Briefcase, 
  Home, 
  Car, 
  Zap, 
  Film, 
  HeartPulse, 
  GraduationCap, 
  Receipt,
  RotateCcw
} from "lucide-react";
import { formatINR, formatDate } from "../utils/formatters";

// Map category keywords to contextual Lucide icons
function getCategoryIcon(category = "", type = "expense") {
  const cat = category.toLowerCase();
  if (cat.includes("food") || cat.includes("dining") || cat.includes("kachori") || cat.includes("restaurant") || cat.includes("snack") || cat.includes("grocer")) {
    return Coffee;
  }
  if (cat.includes("shop") || cat.includes("cloth") || cat.includes("amazon") || cat.includes("purchase")) {
    return ShoppingBag;
  }
  if (cat.includes("salary") || cat.includes("freelance") || cat.includes("work") || cat.includes("bonus") || cat.includes("job")) {
    return Briefcase;
  }
  if (cat.includes("rent") || cat.includes("house") || cat.includes("home") || cat.includes("flat")) {
    return Home;
  }
  if (cat.includes("travel") || cat.includes("car") || cat.includes("fuel") || cat.includes("transport") || cat.includes("uber") || cat.includes("ola")) {
    return Car;
  }
  if (cat.includes("bill") || cat.includes("util") || cat.includes("electric") || cat.includes("wifi") || cat.includes("recharge")) {
    return Zap;
  }
  if (cat.includes("movie") || cat.includes("entertain") || cat.includes("game") || cat.includes("netflix")) {
    return Film;
  }
  if (cat.includes("health") || cat.includes("medic") || cat.includes("doctor") || cat.includes("pharmacy")) {
    return HeartPulse;
  }
  if (cat.includes("education") || cat.includes("course") || cat.includes("book") || cat.includes("college") || cat.includes("tuition")) {
    return GraduationCap;
  }
  return type === "income" ? ArrowUpRight : Receipt;
}

function TransactionList({
  filteredTransactions = [],
  searchTerm,
  setSearchTerm,
  filterDate,
  setFilterDate,
  filterType,
  setFilterType,
  onEdit,
  onRequestDelete,
  onResetFilters,
}) {
  const isFiltered = searchTerm !== "" || filterDate !== "" || filterType !== "all";

  return (
    <div className="card-editorial mt-8 overflow-hidden p-6" id="transactions">
      {/* Header and Filter Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">Recent Transactions</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
              {filteredTransactions.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            View, search, and manage your financial records
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search size={15} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search category or description..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Date Filter */}
          <div className="relative">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
              title="Filter by date"
            />
            {filterDate && (
              <button
                onClick={() => setFilterDate("")}
                className="ml-1.5 text-slate-500 hover:text-slate-800 text-xs underline"
                title="Clear date filter"
              >
                Clear
              </button>
            )}
          </div>

          {/* Type Filter Select */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
          >
            <option value="all">All Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>

          {/* Reset Filters Button */}
          {isFiltered && (
            <button
              onClick={onResetFilters}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              title="Reset all filters"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Transaction Records List */}
      <div className="mt-2 divide-y divide-slate-100">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 border border-slate-200">
              <Filter size={24} />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-slate-900">No transactions found</h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {isFiltered
                ? "No entries match your search or date criteria. Try adjusting or resetting your filters."
                : "Your transaction ledger is empty. Add your first income or expense to get started."}
            </p>
            {isFiltered && (
              <button
                onClick={onResetFilters}
                className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          filteredTransactions.map((transaction) => {
            const Icon = getCategoryIcon(transaction.category, transaction.type);
            const isIncome = transaction.type === "income";

            return (
              <div
                key={transaction._id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2 rounded-xl transition hover:bg-slate-50/80"
              >
                {/* Left: Category Icon & Description */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      isIncome
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-slate-900 truncate capitalize">
                        {transaction.category}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          isIncome
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 truncate mt-0.5 max-w-md">
                      {transaction.description}
                    </p>
                  </div>
                </div>

                {/* Right: Date, Amount & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-4 ml-14 sm:ml-0">
                  <div className="text-left sm:text-right">
                    <p
                      className={`text-sm sm:text-base font-bold tracking-tight tabular-nums ${
                        isIncome ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isIncome ? "+" : "-"}{formatINR(transaction.amount)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDate(transaction.date)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 opacity-90 sm:opacity-60 sm:group-hover:opacity-100 transition">
                    <button
                      onClick={() => onEdit(transaction)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                      title="Edit transaction"
                      aria-label="Edit transaction"
                    >
                      <Edit3 size={15} />
                    </button>

                    <button
                      onClick={() => onRequestDelete(transaction)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
                      title="Delete transaction"
                      aria-label="Delete transaction"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default TransactionList;
