import { 
  Wallet, 
  ArrowRight, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  ShieldCheck, 
  Database, 
  BarChart3, 
  CheckCircle2, 
  User, 
  LogIn, 
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  Layers,
  Clock
} from "lucide-react";

function LandingPage({ 
  onGetStarted, 
  onContinueAsGuest, 
  onLogin, 
  onStartNow 
}) {
  // Handlers with fallback for backwards compatibility
  const handleGetStarted = onGetStarted || onStartNow;
  const handleGuest = onContinueAsGuest || onStartNow;
  const handleLogin = onLogin || onGetStarted || onStartNow;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-slate-900 selection:bg-emerald-500/20 selection:text-emerald-900 flex flex-col font-sans">
      {/* Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#fbfbfa]/90 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-700/20">
              <Wallet className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Smart<span className="text-emerald-700">Finance</span>
              </span>
              <span className="text-[10px] font-medium tracking-wide uppercase text-slate-500">
                Personal Wealth Management
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-8 md:flex">
            <button 
              onClick={() => scrollToSection("features")}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection("preview")}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              Product Preview
            </button>
            <button 
              onClick={() => scrollToSection("privacy")}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              Privacy & Local Storage
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogin}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              <LogIn size={15} />
              <span>Log In</span>
            </button>

            <button
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-6 text-center lg:text-left animate-hero-reveal">
            {/* Restrained Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 animate-stagger-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              <span>Modern Personal Finance</span>
            </div>

            {/* Clear Headline */}
            <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15] animate-stagger-1">
              Clarity over your cash flow. Confidence in your future.
            </h1>

            {/* Concise Product Description */}
            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed animate-stagger-2">
              Track income streams, categorize day-to-day expenditures, and build lasting savings with clean visual metrics. All powered by your local, private MongoDB database.
            </p>

            {/* CTAs: Get Started + Continue as Guest */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 animate-stagger-3">
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={handleGuest}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 active:scale-[0.98] transition shadow-xs cursor-pointer"
              >
                <User size={16} className="text-slate-500" />
                <span>Continue as Guest</span>
              </button>
            </div>

            {/* Sub-note on Guest mode & safety */}
            <p className="mt-3 text-xs text-slate-500 animate-stagger-3">
              No credit card required. Guest mode stores data in your local browser storage.
            </p>

            {/* 3 Honest Value Points */}
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-slate-200 pt-6 text-left animate-stagger-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Local DB</p>
                <p className="mt-1 text-sm font-bold text-slate-900">100% Private</p>
                <p className="text-[11px] text-slate-500">MongoDB Compass</p>
              </div>
              <div className="border-l border-slate-200 pl-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Currency</p>
                <p className="mt-1 text-sm font-bold text-slate-900">₹ Indian Rupee</p>
                <p className="text-[11px] text-slate-500">Clean tabular figures</p>
              </div>
              <div className="border-l border-slate-200 pl-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Control</p>
                <p className="mt-1 text-sm font-bold text-slate-900">Zero Lock-In</p>
                <p className="text-[11px] text-slate-500">Import guest to account</p>
              </div>
            </div>
          </div>

          {/* Right Column: Realistic Product Preview Card (Editorial, Authentic) */}
          <div className="lg:col-span-6 animate-preview-in" id="preview">
            <div className="relative mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5">
              
              {/* Product Preview Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-800">Financial Overview</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">October 2026</span>
                </div>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Live Balance
                </span>
              </div>

              {/* Stat Overview Grid */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Net Balance</span>
                  <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">₹68,400</p>
                </div>
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <div className="flex items-center justify-between text-emerald-700 text-[10px] font-semibold uppercase">
                    <span>Income</span>
                    <ArrowUpRight size={13} />
                  </div>
                  <p className="mt-1 text-base font-bold text-emerald-700 tabular-nums">₹95,000</p>
                </div>
                <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3">
                  <div className="flex items-center justify-between text-rose-700 text-[10px] font-semibold uppercase">
                    <span>Expenses</span>
                    <ArrowDownRight size={13} />
                  </div>
                  <p className="mt-1 text-base font-bold text-rose-700 tabular-nums">₹26,600</p>
                </div>
              </div>

              {/* Visual Breakdown Bar */}
              <div className="mt-4 rounded-xl border border-slate-200/70 bg-white p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Monthly Cash Flow</span>
                  <span className="text-slate-500 text-[11px]">72% Savings Rate</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex">
                  <div className="h-full bg-emerald-600" style={{ width: "72%" }} title="Savings / Inflow" />
                  <div className="h-full bg-rose-500" style={{ width: "28%" }} title="Expenses" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    <span>Retained Savings</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <span>Expenditures</span>
                  </div>
                </div>
              </div>

              {/* Sample Authentic Transactions Preview */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Recent Activity</span>
                  <span className="text-[11px] font-normal text-slate-400">Real-time sync</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                        <TrendingUp size={14} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">Consulting Stipend</p>
                        <p className="text-[10px] text-slate-400">Income • Direct Deposit</p>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-700 tabular-nums">+₹45,000</span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-100 text-rose-700">
                        <TrendingDown size={14} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">Organic Groceries</p>
                        <p className="text-[10px] text-slate-400">Expense • Daily Food</p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-800 tabular-nums">-₹3,420</span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-100 text-rose-700">
                        <Receipt size={14} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">High-Speed Fiber Internet</p>
                        <p className="text-[10px] text-slate-400">Expense • Utilities</p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-800 tabular-nums">-₹1,199</span>
                  </div>
                </div>
              </div>

              {/* Bottom Interactive Trigger Banner */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Ready to track your own expenses?</span>
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  <span>Launch Application</span>
                  <ArrowRight size={13} />
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-600 text-white">
              <Wallet className="h-3.5 w-3.5" />
            </div>
            <span className="font-semibold text-slate-800">Smart Finance</span>
            <span>—</span>
            <span>Local & Private Personal Finance Tracker</span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleGuest} 
              className="hover:text-slate-900 transition cursor-pointer"
            >
              Guest Mode
            </button>
            <span>•</span>
            <button 
              onClick={handleLogin} 
              className="hover:text-slate-900 transition cursor-pointer"
            >
              Sign In
            </button>
            <span>•</span>
            <button 
              onClick={handleGetStarted} 
              className="font-medium text-emerald-700 hover:text-emerald-800 transition cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
