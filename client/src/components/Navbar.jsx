import { 
  Wallet, 
  PlusCircle, 
  Calendar, 
  Menu, 
  X,
  Home,
  User,
  LogOut,
  LogIn
} from "lucide-react";

function Navbar({ 
  onOpenAdd, 
  isBackendOnline, 
  mobileSidebarOpen, 
  setMobileSidebarOpen,
  onNavigateHome,
  onNavigateAuth,
  user,
  isGuest,
  onLogout
}) {
  const currentDateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div 
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Return to Welcome Page"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs ring-1 ring-emerald-700/20 group-hover:bg-emerald-700 transition">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  Smart<span className="text-emerald-700">Finance</span>
                </span>
                {isGuest && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                    Guest Mode
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Center: Live Date Pill & Home Link */}
        <div className="hidden items-center gap-3 md:flex">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
            >
              <Home size={13} className="text-emerald-600" />
              <span>Welcome Page</span>
            </button>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
            <Calendar size={13} className="text-slate-500" />
            <span>{currentDateStr}</span>
          </div>
        </div>

        {/* Right: User / Guest State & Add CTA */}
        <div className="flex items-center gap-3">
          
          {/* Guest state indicators */}
          {isGuest ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={onNavigateAuth}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
              >
                <LogIn size={13} />
                <span>Create Account</span>
              </button>
            </div>
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-900 leading-tight">
                  {user.name || "My Account"}
                </span>
                <span className="text-[10px] text-slate-500">
                  {user.email || user.phone}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                title="Sign Out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={onNavigateAuth}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Quick Add Button */}
          <button
            onClick={onOpenAdd}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer"
          >
            <PlusCircle size={15} />
            <span className="hidden sm:inline">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
