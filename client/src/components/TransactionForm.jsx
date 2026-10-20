import { useState } from "react";
import { 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Calendar, 
  Tag, 
  FileText, 
  X, 
  Check
} from "lucide-react";
import { formatDateInput } from "../utils/formatters";
import { createTransaction, updateTransaction } from "../services/transactionService";

const COMMON_CATEGORIES = {
  expense: [
    "Food & Dining",
    "Groceries",
    "Rent & Housing",
    "Travel & Transport",
    "Shopping",
    "Utilities & Bills",
    "Entertainment",
    "Healthcare",
    "Education",
    "Personal Care",
    "Other Expense"
  ],
  income: [
    "Salary",
    "Freelance",
    "Investments",
    "Business",
    "Bonus",
    "Rental Income",
    "Gifts",
    "Dividends",
    "Other Income"
  ]
};

function TransactionForm({
  isOpen = true,
  onClose,
  editingTransaction,
  onSave,
  token,
  isGuest
}) {
  const [type, setType] = useState(editingTransaction?.type || "expense");
  const [amount, setAmount] = useState(editingTransaction?.amount ? String(editingTransaction.amount) : "");
  const [category, setCategory] = useState(editingTransaction?.category || "");
  const [description, setDescription] = useState(editingTransaction?.description || "");
  const [date, setDate] = useState(formatDateInput(editingTransaction?.date || new Date()));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid amount greater than 0");
      return;
    }

    if (!category.trim()) {
      setError("Please select or enter a category");
      return;
    }

    if (!description.trim()) {
      setError("Please enter a description for this transaction");
      return;
    }

    if (!date) {
      setError("Please select a transaction date");
      return;
    }

    const payload = {
      type,
      amount: numAmount,
      category: category.trim(),
      description: description.trim(),
      date,
    };

    setIsSubmitting(true);

    try {
      const isEditing = Boolean(editingTransaction?._id);
      let data;
      if (isEditing) {
        data = await updateTransaction(editingTransaction._id, payload, { token, isGuest });
      } else {
        data = await createTransaction(payload, { token, isGuest });
      }

      // Invoke parent handler to update state seamlessly without page reload
      onSave(data, isEditing);
      if (onClose) onClose();
    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Network error. Please check connection.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) return null;

  const currentCategorySuggestions = COMMON_CATEGORIES[type] || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div 
        className="card-editorial relative w-full max-w-lg p-6 shadow-2xl animate-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-dialog-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              type === "income" 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}>
              {type === "income" ? <ArrowUpCircle size={22} /> : <ArrowDownCircle size={22} />}
            </div>
            <div>
              <h2 id="form-dialog-title" className="text-lg font-bold text-slate-900">
                {editingTransaction ? "Edit Transaction" : "New Transaction"}
              </h2>
              <p className="text-xs text-slate-500">
                {editingTransaction ? "Modify existing transaction details" : "Record an income or expense entry"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Error message banner */}
        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Type Segmented Control */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setType("expense");
                  if (!editingTransaction && !category) setCategory("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                  type === "expense"
                    ? "bg-white text-rose-700 shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ArrowDownCircle size={16} />
                <span>Expense</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType("income");
                  if (!editingTransaction && !category) setCategory("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all ${
                  type === "income"
                    ? "bg-white text-emerald-700 shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ArrowUpCircle size={16} />
                <span>Income</span>
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Amount (₹ INR) *
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500 font-bold">
                ₹
              </span>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-base font-semibold text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition tabular-nums"
              />
            </div>
          </div>

          {/* Category Input & Quick Chips */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Category *
            </label>
            <div className="relative">
              <Tag size={16} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                list="category-options"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Food & Dining, Salary, Groceries..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
              />
              <datalist id="category-options">
                {currentCategorySuggestions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            {/* Category Quick Chips */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {currentCategorySuggestions.slice(0, 5).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    category === cat
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 border border-transparent"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Description *
            </label>
            <div className="relative">
              <FileText size={16} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What was this transaction for?"
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Date *
            </label>
            <div className="relative">
              <Calendar size={16} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white shadow-xs transition-all ${
                type === "income"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-slate-900 hover:bg-slate-800"
              } active:scale-[0.98] disabled:opacity-50`}
            >
              <Check size={16} />
              <span>
                {isSubmitting
                  ? "Saving..."
                  : editingTransaction
                  ? "Update Transaction"
                  : "Add Transaction"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionForm;
