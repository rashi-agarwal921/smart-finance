import { useEffect, useState, useMemo } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import StatCard from "./StatCard";
import FinanceCharts from "./FinanceCharts";
import MonthlySummary from "./MonthlySummary";
import TransactionForm from "./TransactionForm";
import TransactionList from "./TransactionList";
import DeleteConfirmModal from "./DeleteConfirmModal";
import Toast from "./Toast";
import GuestBannerToast from "./GuestBannerToast";
import ImportGuestModal from "./ImportGuestModal";
import LegacyMigrationPrompt from "./LegacyMigrationPrompt";
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  PlusCircle, 
  RefreshCw, 
  AlertTriangle,
  ArrowLeft,
  User,
  ShieldAlert
} from "lucide-react";
import { safeDate, formatDateInput } from "../utils/formatters";
import { useAuth } from "../context/AuthContext";
import { 
  fetchTransactions, 
  deleteTransaction as removeTransactionService, 
  getGuestTransactions, 
  importGuestTransactions,
  checkLegacyStatus,
  claimLegacyTransactions
} from "../services/transactionService";

function Dashboard({ onNavigateHome, onNavigateAuth }) {
  const { user, token, isGuest, logout, isAuthenticated } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [isBackendOnline, setIsBackendOnline] = useState(false);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Navigation & UI states
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Delete modal state
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Guest import modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [guestTransactionsToImport, setGuestTransactionsToImport] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState("");

  // Legacy migration state
  const [legacyCount, setLegacyCount] = useState(0);
  const [isClaimingLegacy, setIsClaimingLegacy] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState(null);

  function showToast(message, type = "success") {
    setToast({ message, type });
  }

  // Check for guest records to import when user is authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      const guestRecords = getGuestTransactions();
      if (guestRecords.length > 0) {
        setGuestTransactionsToImport(guestRecords);
        setIsImportModalOpen(true);
      }

      // Check for unassigned legacy transactions in MongoDB
      checkLegacyStatus(token)
        .then((status) => {
          if (status && status.unassignedCount > 0) {
            setLegacyCount(status.unassignedCount);
          }
        })
        .catch((err) => console.warn("Legacy status check error:", err));
    }
  }, [isAuthenticated, token]);

  // Load transactions on mount and when auth state changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setFetchError("");

    fetchTransactions({ token, isGuest })
      .then((data) => {
        if (isMounted) {
          setTransactions(Array.isArray(data) ? data : []);
          setIsBackendOnline(true);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("Fetch transactions error:", err);
        if (isMounted) {
          if (!isGuest) {
            setFetchError("Unable to reach backend server. Please verify the server is running on port 5000.");
            setIsBackendOnline(false);
          }
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token, isGuest]);

  // Manual refresh handler for the Sync button
  async function handleManualSync() {
    setIsLoading(true);
    setFetchError("");
    try {
      const data = await fetchTransactions({ token, isGuest });
      setTransactions(Array.isArray(data) ? data : []);
      setIsBackendOnline(true);
      showToast(isGuest ? "Local guest ledger refreshed" : "Data synced from MongoDB", "info");
    } catch (err) {
      console.error("Sync error:", err);
      setFetchError("Unable to reach backend server.");
      setIsBackendOnline(false);
      showToast("Sync failed. Check connection.", "error");
    } finally {
      setIsLoading(false);
    }
  }

  // Handle guest data import confirmation
  async function handleConfirmImport() {
    if (guestTransactionsToImport.length === 0 || !token) return;
    setIsImporting(true);
    setImportError("");

    try {
      const result = await importGuestTransactions(guestTransactionsToImport, token);
      showToast(result.message || "Guest transactions successfully imported!", "success");
      setIsImportModalOpen(false);
      setGuestTransactionsToImport([]);

      // Reload user transactions from backend
      const updated = await fetchTransactions({ token, isGuest: false });
      setTransactions(updated);
    } catch (err) {
      console.error("Import failed:", err);
      setImportError(err.message || "Failed to import guest data. Your local transactions have been safely kept.");
    } finally {
      setIsImporting(false);
    }
  }

  // Handle claiming unassigned legacy database records
  async function handleClaimLegacy() {
    if (!token) return;
    setIsClaimingLegacy(true);
    try {
      const res = await claimLegacyTransactions(token);
      showToast(res.message || "Legacy transactions claimed!", "success");
      setLegacyCount(0);
      // Reload user transactions
      const updated = await fetchTransactions({ token, isGuest: false });
      setTransactions(updated);
    } catch (err) {
      console.error("Claim legacy error:", err);
      showToast(err.message || "Failed to claim legacy records", "error");
    } finally {
      setIsClaimingLegacy(false);
    }
  }

  // Total metrics calculations
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
    };
  }, [transactions]);

  // Current month savings calculation
  const monthlySavings = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    const curMonthTransactions = transactions.filter((t) => {
      const d = safeDate(t.date || t.createdAt);
      return d && d.getFullYear() === curYear && d.getMonth() === curMonth;
    });

    const mIncome = curMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const mExpense = curMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return mIncome - mExpense;
  }, [transactions]);

  // Filtered transactions combining Search, Date, and Type
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const search = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !search ||
        String(transaction.category || "").toLowerCase().includes(search) ||
        String(transaction.description || "").toLowerCase().includes(search);

      const transactionDateStr = formatDateInput(transaction.date);
      const matchesDate = !filterDate || transactionDateStr === filterDate;

      const matchesType = filterType === "all" || transaction.type === filterType;

      return matchesSearch && matchesDate && matchesType;
    });
  }, [transactions, searchTerm, filterDate, filterType]);

  // Handler for saving transaction (from TransactionForm)
  function handleSaveTransaction(savedDoc, isEdit) {
    if (isEdit) {
      setTransactions((current) =>
        current.map((t) => (t._id === savedDoc._id ? savedDoc : t))
      );
      showToast("Transaction updated successfully!", "success");
    } else {
      setTransactions((current) => [savedDoc, ...current]);
      showToast("New transaction added successfully!", "success");
    }
    setEditingTransaction(null);
    setIsFormOpen(false);
  }

  // Trigger edit modal
  function handleEditClick(transaction) {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  }

  // Trigger delete confirmation modal
  function handleDeleteRequest(transaction) {
    setDeleteCandidate(transaction);
  }

  // Confirm delete operation
  async function handleConfirmDelete() {
    if (!deleteCandidate) return;
    setIsDeleting(true);

    try {
      await removeTransactionService(deleteCandidate._id, { token, isGuest });

      setTransactions((current) =>
        current.filter((t) => t._id !== deleteCandidate._id)
      );
      showToast("Transaction removed permanently", "info");
      setDeleteCandidate(null);
    } catch (err) {
      console.error("Delete failed:", err);
      showToast(err.message || "Failed to delete transaction", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleResetFilters() {
    setSearchTerm("");
    setFilterDate("");
    setFilterType("all");
  }

  function handleOpenAdd() {
    setEditingTransaction(null);
    setIsFormOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-slate-900 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-900 animate-fade-in">
      {/* Top Navigation */}
      <Navbar
        onOpenAdd={handleOpenAdd}
        isBackendOnline={isBackendOnline}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        onNavigateHome={onNavigateHome}
        onNavigateAuth={onNavigateAuth}
        user={user}
        isGuest={isGuest}
        onLogout={logout}
      />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          totalBalance={balance}
          monthlySavings={monthlySavings}
          mobileSidebarOpen={mobileSidebarOpen}
          setMobileSidebarOpen={setMobileSidebarOpen}
          onNavigateHome={onNavigateHome}
        />

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          
          {/* Subtle Guest Mode Top Notice Banner */}
          {isGuest && (
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 shadow-xs">
              <div className="flex items-center gap-2">
                <User size={15} className="text-amber-800 shrink-0" />
                <span>
                  <strong>Guest Mode:</strong> Transactions are stored in this browser's local storage. Create an account to permanently sync your data.
                </span>
              </div>
              <button
                onClick={onNavigateAuth}
                className="font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer shrink-0"
              >
                Create Account →
              </button>
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3">
                {onNavigateHome && (
                  <button
                    onClick={onNavigateHome}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer"
                    title="Return to Welcome Landing Page"
                  >
                    <ArrowLeft size={13} />
                    <span>Home</span>
                  </button>
                )}
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Financial Overview
                </h1>
                {isGuest ? (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                    Guest Mode
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                    Live Account
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Monitor your cash flow, track expenses by category, and optimize your monthly savings.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleManualSync}
                disabled={isLoading}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer shadow-xs"
                title="Refresh transaction data"
              >
                <RefreshCw size={14} className={isLoading ? "animate-spin text-emerald-600" : ""} />
                <span>{isLoading ? "Syncing..." : "Sync"}</span>
              </button>

              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer"
              >
                <PlusCircle size={16} />
                <span>Add Transaction</span>
              </button>
            </div>
          </div>

          {/* Backend Error Banner */}
          {fetchError && !isGuest && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs sm:text-sm text-rose-800 flex items-start gap-3">
              <AlertTriangle size={18} className="shrink-0 text-rose-600 mt-0.5" />
              <div>
                 <p className="font-semibold">{fetchError}</p>
                 <p className="text-xs text-rose-700 mt-0.5">Please make sure the Express backend server is running on port 5000.</p>
              </div>
            </div>
          )}

          {/* Legacy Transactions Migration Prompt */}
          {!isGuest && legacyCount > 0 && (
            <LegacyMigrationPrompt
              count={legacyCount}
              onClaim={handleClaimLegacy}
              onDismiss={() => setLegacyCount(0)}
              isClaiming={isClaimingLegacy}
            />
          )}

          {/* Navigation Tab Content */}
          {currentTab === "dashboard" && (
            <div className="space-y-8 animate-fade-in">
              {/* 4 Primary Stat Cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" id="dashboard">
                <StatCard
                  title="Total Net Balance"
                  amount={balance}
                  icon={Wallet}
                  variant="balance"
                  subtitle="All-time Net Balance"
                  badge={balance >= 0 ? "Surplus" : "Deficit"}
                />

                <StatCard
                  title="Total Income"
                  amount={totalIncome}
                  icon={TrendingUp}
                  variant="income"
                  subtitle="All recorded earnings"
                  badge="Inflow"
                />

                <StatCard
                  title="Total Expenses"
                  amount={totalExpense}
                  icon={TrendingDown}
                  variant="expense"
                  subtitle="All recorded spendings"
                  badge="Outflow"
                />

                <StatCard
                  title="This Month's Savings"
                  amount={monthlySavings}
                  icon={PiggyBank}
                  variant="savings"
                  subtitle="Current Calendar Month"
                  badge={monthlySavings >= 0 ? "Saved" : "Negative"}
                />
              </div>

              {/* Cash Flow Visualizations */}
              <FinanceCharts transactions={transactions} />

              {/* Monthly Breakdown */}
              <MonthlySummary transactions={transactions} />

              {/* Ledger */}
              <TransactionList
                filteredTransactions={filteredTransactions}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filterDate={filterDate}
                setFilterDate={setFilterDate}
                filterType={filterType}
                setFilterType={setFilterType}
                onEdit={handleEditClick}
                onRequestDelete={handleDeleteRequest}
                onResetFilters={handleResetFilters}
              />
            </div>
          )}

          {currentTab === "analytics" && (
            <div className="space-y-8 animate-fade-in">
              <FinanceCharts transactions={transactions} />
              <MonthlySummary transactions={transactions} />
            </div>
          )}

          {currentTab === "transactions" && (
            <div className="animate-fade-in">
              <TransactionList
                filteredTransactions={filteredTransactions}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filterDate={filterDate}
                setFilterDate={setFilterDate}
                filterType={filterType}
                setFilterType={setFilterType}
                onEdit={handleEditClick}
                onRequestDelete={handleDeleteRequest}
                onResetFilters={handleResetFilters}
              />
            </div>
          )}

          {currentTab === "monthly" && (
            <div className="animate-fade-in">
              <MonthlySummary transactions={transactions} />
            </div>
          )}
        </main>
      </div>

      {/* Transaction Modal (Add / Edit) */}
      <TransactionForm
        key={editingTransaction?._id || (isFormOpen ? "open" : "closed")}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTransaction(null);
        }}
        editingTransaction={editingTransaction}
        onSave={handleSaveTransaction}
        token={token}
        isGuest={isGuest}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteCandidate)}
        transaction={deleteCandidate}
        isDeleting={isDeleting}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Guest Mode Toast Notification */}
      {isGuest && (
        <GuestBannerToast onCreateAccount={onNavigateAuth} />
      )}

      {/* Import Guest Transactions Confirmation Modal */}
      <ImportGuestModal
        isOpen={isImportModalOpen}
        guestTransactions={guestTransactionsToImport}
        onConfirm={handleConfirmImport}
        onSkip={() => setIsImportModalOpen(false)}
        isImporting={isImporting}
        error={importError}
      />

      {/* Toast Notification Container */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
