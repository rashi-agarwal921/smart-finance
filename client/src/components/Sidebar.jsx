import { 
  LayoutDashboard, 
  PieChart, 
  ReceiptText, 
  CalendarRange, 
  Database,
  TrendingUp,
  Home
} from "lucide-react";
import { formatINR } from "../utils/formatters";

function Sidebar({ 
  currentTab = "dashboard", 
  setCurrentTab, 
  totalBalance = 0,
  monthlySavings = 0,
  mobileSidebarOpen, 
  setMobileSidebarOpen,
  onNavigateHome
}) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics & Charts", icon: PieChart },
    { id: "transactions", label: "Transactions", icon: ReceiptText },
    { id: "monthly", label: "Monthly Summary", icon: CalendarRange },
  ];

  function handleSelect(id) {
    if (setCurrentTab) setCurrentTab(id);
    if (setMobileSidebarOpen) setMobileSidebarOpen(false);

    // Smooth scroll to relevant section if on dashboard
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white p-5 transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } flex flex-col justify-between`}
      >
        <div>
          {/* Section Header */}
          <div className="mb-4 px-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Navigation</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Main Navigation">
            {onNavigateHome && (
              <button
                onClick={() => {
                  if (setMobileSidebarOpen) setMobileSidebarOpen(false);
                  onNavigateHome();
                }}
                className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent transition-all cursor-pointer mb-2"
              >
                <Home size={17} className="text-slate-400 group-hover:text-emerald-700 transition-colors" />
                <span>Welcome Page</span>
              </button>
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  }`}
                >
                  <Icon 
                    size={17} 
                    className={`transition-colors ${
                      isActive ? "text-emerald-700" : "text-slate-400 group-hover:text-slate-600"
                    }`} 
                  />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Snapshot Card */}
        <div className="mt-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Net Balance</span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-100/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                <TrendingUp size={10} /> Active
              </span>
            </div>
            
            <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatINR(totalBalance)}
            </p>

            <div className="mt-3 border-t border-slate-200/80 pt-2.5 flex items-center justify-between text-xs text-slate-500">
              <span>This Month:</span>
              <span className={`font-semibold tabular-nums ${monthlySavings >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {monthlySavings >= 0 ? "+" : ""}{formatINR(monthlySavings)}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Database size={12} className="text-slate-400" />
              <span>MongoDB Local Storage</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
