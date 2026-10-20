import { useState, useEffect, useRef } from "react";
import { 
  Wallet, 
  Mail, 
  Phone, 
  KeyRound, 
  Lock, 
  User, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Eye, 
  EyeOff,
  ShieldCheck,
  HelpCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000/api";

function AuthPage({ onNavigateHome, onAuthSuccess, onContinueGuest }) {
  const { login, continueAsGuest } = useAuth();

  // Mode: 'login' | 'register' | 'forgot' | 'reset'
  const [authMode, setAuthMode] = useState("login");
  // Identifier type: 'email' | 'phone'
  const [identifierType, setIdentifierType] = useState("email");
  // Auth method: 'otp' | 'password'
  const [authMethod, setAuthMethod] = useState("otp");

  // Step: 1 = Enter identifier / credentials, 2 = Enter OTP code
  const [step, setStep] = useState(1);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Forgot / Reset Password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [isSubmittingForgot, setIsSubmittingForgot] = useState(false);
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);

  // Status feedback
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [normalizedTarget, setNormalizedTarget] = useState("");

  const otpInputRefs = useRef([]);

  // Check URL parameters for reset token (?token=...&mode=reset)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    const modeParam = params.get("mode");

    if (tokenParam && modeParam === "reset") {
      setAuthMode("reset");
      setResetToken(tokenParam);
    }
  }, []);

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCooldown]);

  const targetIdentifier = identifierType === "email" ? email.trim() : phone.trim();

  // Switch between Login and Register
  function switchMode(newMode) {
    setAuthMode(newMode);
    setStep(1);
    setErrorMessage("");
    setInfoMessage("");
    setOtpCode(["", "", "", "", "", ""]);
    setForgotSubmitted(false);
    setResetSuccess(false);
  }

  // Switch between Email and Mobile Number
  function switchIdentifierType(newType) {
    setIdentifierType(newType);
    setErrorMessage("");
    setInfoMessage("");
    setOtpCode(["", "", "", "", "", ""]);
  }

  // Step 1: Send OTP
  async function handleSendOtp(e) {
    if (e) e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!targetIdentifier) {
      setErrorMessage(`Please enter your ${identifierType === "email" ? "email address" : "mobile phone number"}`);
      return;
    }

    if (identifierType === "email" && !/^\S+@\S+\.\S+$/.test(targetIdentifier)) {
      setErrorMessage("Please enter a valid email address");
      return;
    }

    if (identifierType === "phone" && targetIdentifier.replace(/\D/g, "").length < 10) {
      setErrorMessage("Please enter a valid phone number with at least 10 digits");
      return;
    }

    setIsSendingOtp(true);

    try {
      const response = await fetch(`${API_BASE}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: identifierType,
          target: targetIdentifier,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to dispatch verification code");
      }

      setStep(2);
      setResendCooldown(data.cooldownSeconds || 60);
      const recipient = data.target || targetIdentifier;
      setNormalizedTarget(recipient);
      if (data.deliveryMode === "dev-simulated") {
        setInfoMessage(
          `[Local Dev Mode] Real SMS gateway not configured. Verification code was printed in your backend server terminal for ${recipient}.`
        );
      } else {
        setInfoMessage(
          data.message || `A 6-digit code was sent to ${recipient}`
        );
      }

      setTimeout(() => {
        if (otpInputRefs.current[0]) {
          otpInputRefs.current[0].focus();
        }
      }, 100);
    } catch (err) {
      console.error("OTP send error:", err);
      setErrorMessage(err.message || "Unable to send verification code. Check server connection.");
    } finally {
      setIsSendingOtp(false);
    }
  }

  // Step 2: Handle OTP digit input & auto-advance
  function handleOtpDigitChange(index, value) {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...otpCode];
    newCode[index] = value.slice(-1);
    setOtpCode(newCode);

    if (value && index < 5 && otpInputRefs.current[index + 1]) {
      otpInputRefs.current[index + 1].focus();
    }
  }

  function handleOtpKeyDown(index, e) {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      otpInputRefs.current[index - 1].focus();
    }
  }

  function handleOtpPaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const newCode = [...otpCode];
    for (let i = 0; i < 6; i++) {
      newCode[i] = pasted[i] || "";
    }
    setOtpCode(newCode);

    const focusIdx = Math.min(pasted.length, 5);
    if (otpInputRefs.current[focusIdx]) {
      otpInputRefs.current[focusIdx].focus();
    }
  }

  // Step 2: Verify OTP
  async function handleVerifyOtp(e) {
    if (e) e.preventDefault();
    setErrorMessage("");

    const fullCode = otpCode.join("");
    if (fullCode.length !== 6) {
      setErrorMessage("Please enter all 6 digits of the verification code");
      return;
    }

    setIsVerifyingOtp(true);

    try {
      const response = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: identifierType,
          target: normalizedTarget || targetIdentifier,
          code: fullCode,
          name: name.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Verification failed");
      }

      login(data.token, data.user);
      if (onAuthSuccess) onAuthSuccess();
    } catch (err) {
      console.error("Verification error:", err);
      setErrorMessage(err.message || "Invalid verification code");
    } finally {
      setIsVerifyingOtp(false);
    }
  }

  // Password Authentication (Register or Login)
  async function handlePasswordAuth(e) {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!targetIdentifier) {
      setErrorMessage(`Please enter your ${identifierType === "email" ? "email address" : "mobile phone number"}`);
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your password");
      return;
    }

    if (authMode === "register") {
      if (password.length < 6) {
        setErrorMessage("Password must be at least 6 characters long");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match");
        return;
      }
    }

    setIsSubmittingPassword(true);

    try {
      const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
      const payload = authMode === "register"
        ? {
            name: name.trim() || "User",
            email: identifierType === "email" ? targetIdentifier : undefined,
            phone: identifierType === "phone" ? targetIdentifier : undefined,
            password,
          }
        : {
            identifier: targetIdentifier,
            password,
          };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      login(data.token, data.user);
      if (onAuthSuccess) onAuthSuccess();
    } catch (err) {
      console.error("Password auth error:", err);
      setErrorMessage(err.message || "Authentication error. Check server status.");
    } finally {
      setIsSubmittingPassword(false);
    }
  }

  // Forgot Password submission
  async function handleForgotPassword(e) {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!forgotEmail || !forgotEmail.trim()) {
      setErrorMessage("Please enter your registered email address");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(forgotEmail.trim())) {
      setErrorMessage("Please enter a valid email address");
      return;
    }

    setIsSubmittingForgot(true);

    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
      });

      const data = await response.json();

      setInfoMessage(
        data.message || "If an account exists with that email address, password reset instructions have been dispatched."
      );
      setForgotSubmitted(true);
    } catch (err) {
      console.error("Forgot password error:", err);
      setErrorMessage("Unable to process request. Please try again later.");
    } finally {
      setIsSubmittingForgot(false);
    }
  }

  // Reset Password submission
  async function handleResetPassword(e) {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters long");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setIsSubmittingReset(true);

    try {
      const response = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }

      setResetSuccess(true);
      setInfoMessage("Password successfully updated! Redirecting to sign in...");

      setTimeout(() => {
        setAuthMode("login");
        setAuthMethod("password");
        setPassword("");
        setConfirmPassword("");
        // Clear reset parameters from URL
        window.history.replaceState({}, "", "/auth");
      }, 1800);
    } catch (err) {
      console.error("Reset password error:", err);
      setErrorMessage(err.message || "Invalid or expired reset token");
    } finally {
      setIsSubmittingReset(false);
    }
  }

  function handleGuestClick() {
    continueAsGuest();
    if (onContinueGuest) onContinueGuest();
  }

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-emerald-500/20 selection:text-emerald-900 animate-fade-in">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div 
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2.5 cursor-pointer group"
          title="Return to Welcome Page"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-700/20 group-hover:bg-emerald-700 transition">
            <Wallet className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Smart<span className="text-emerald-700">Finance</span>
          </span>
        </div>

        <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
          {authMode === "login" && "Welcome back"}
          {authMode === "register" && "Create your account"}
          {authMode === "forgot" && "Recover your password"}
          {authMode === "reset" && "Choose a new password"}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          {authMode === "login" && "Sign in to access your saved transactions and cash flow insights"}
          {authMode === "register" && "Get started with your private, local financial management workspace"}
          {authMode === "forgot" && "Enter your registered email and we'll send recovery instructions"}
          {authMode === "reset" && "Enter your new password below to regain access to your account"}
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="card-editorial p-6 sm:p-8 bg-white shadow-sm">
          
          {/* Mode Switcher: Sign In vs Create Account (Hidden when in Forgot or Reset mode) */}
          {(authMode === "login" || authMode === "register") && (
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 mb-6">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                  authMode === "login"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                  authMode === "register"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 animate-fade-in">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 animate-fade-in">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {authMode === "forgot" && (
            <div className="animate-fade-in">
              {forgotSubmitted ? (
                <div className="text-center py-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-3">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Check Your Inbox</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    If an account is associated with <span className="font-semibold text-slate-800">{forgotEmail}</span>, you will receive a secure password reset link valid for 15 minutes.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingForgot}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
                  >
                    <span>{isSubmittingForgot ? "Processing..." : "Send Recovery Link"}</span>
                    <ArrowRight size={15} />
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Remember your password? Sign in
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* VIEW: RESET PASSWORD (With Token) */}
          {authMode === "reset" && (
            <div className="animate-fade-in">
              {resetSuccess ? (
                <div className="text-center py-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-3">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Password Updated</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Redirecting you to sign in with your new credentials...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        required
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-9 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter your new password"
                        required
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReset}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
                  >
                    <span>{isSubmittingReset ? "Updating Password..." : "Update Password & Sign In"}</span>
                    <CheckCircle2 size={16} />
                  </button>
                </form>
              )}
            </div>
          )}

          {/* VIEW: STANDARD AUTH (LOGIN / REGISTER) */}
          {(authMode === "login" || authMode === "register") && step === 1 && (
            <div>
              {/* Secondary Switcher: Email vs Mobile Number */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Authentication Channel
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => switchIdentifierType("email")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition cursor-pointer ${
                      identifierType === "email"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold"
                        : "border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <Mail size={14} />
                    <span>Email Address</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchIdentifierType("phone")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition cursor-pointer ${
                      identifierType === "phone"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold"
                        : "border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <Phone size={14} />
                    <span>Mobile Number</span>
                  </button>
                </div>
              </div>

              {/* Authentication Type Switcher: OTP vs Password */}
              <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs text-slate-500">Sign-in method</span>
                <div className="flex gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setAuthMethod("otp")}
                    className={`font-semibold cursor-pointer ${
                      authMethod === "otp" ? "text-emerald-700 underline" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    One-Time Password (OTP)
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setAuthMethod("password")}
                    className={`font-semibold cursor-pointer ${
                      authMethod === "password" ? "text-emerald-700 underline" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Password
                  </button>
                </div>
              </div>

              {/* Form Fields for Step 1 */}
              <form onSubmit={authMethod === "otp" ? handleSendOtp : handlePasswordAuth} className="space-y-4">
                {/* Full Name (if registering) */}
                {authMode === "register" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                      />
                    </div>
                  </div>
                )}

                {/* Identifier Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {identifierType === "email" ? "Email Address" : "Mobile Phone Number"}
                  </label>
                  <div className="relative">
                    {identifierType === "email" ? (
                      <Mail size={15} className="absolute left-3 top-3 text-slate-400" />
                    ) : (
                      <Phone size={15} className="absolute left-3 top-3 text-slate-400" />
                    )}
                    <input
                      type={identifierType === "email" ? "email" : "tel"}
                      value={identifierType === "email" ? email : phone}
                      onChange={(e) =>
                        identifierType === "email" ? setEmail(e.target.value) : setPhone(e.target.value)
                      }
                      placeholder={
                        identifierType === "email" ? "you@example.com" : "+91 98765 43210"
                      }
                      required
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                    />
                  </div>
                </div>

                {/* Password Fields (if authMethod is password) */}
                {authMethod === "password" && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Password
                        </label>
                        {authMode === "login" && (
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode("forgot");
                              setErrorMessage("");
                              setInfoMessage("");
                              if (identifierType === "email" && email) {
                                setForgotEmail(email);
                              }
                            }}
                            className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                          className="w-full rounded-lg border border-slate-300 pl-9 pr-9 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    {authMode === "register" && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={isSendingOtp || isSubmittingPassword}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
                >
                  {authMethod === "otp" ? (
                    <>
                      <span>{isSendingOtp ? "Dispatching Code..." : "Send Verification Code"}</span>
                      <ArrowRight size={15} />
                    </>
                  ) : (
                    <>
                      <span>
                        {isSubmittingPassword 
                          ? "Authenticating..." 
                          : authMode === "login" 
                            ? "Sign In" 
                            : "Create Account"}
                      </span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: OTP Verification Screen */}
          {(authMode === "login" || authMode === "register") && step === 2 && (
            <div className="animate-fade-in">
              <div className="text-center mb-5">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-2">
                  <KeyRound size={18} />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Enter 6-Digit Code</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Sent to <span className="font-semibold text-slate-800">{normalizedTarget || targetIdentifier}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setErrorMessage("");
                  }}
                  className="mt-1 text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Change recipient
                </button>
              </div>

              {/* 6 Digit Input Boxes */}
              <div 
                className="flex justify-center gap-2 mb-6" 
                onPaste={handleOtpPaste}
              >
                {otpCode.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="h-12 w-11 text-center text-lg font-bold rounded-lg border border-slate-300 text-slate-900 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 focus:outline-none transition"
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifyingOtp || otpCode.join("").length !== 6}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
              >
                <span>{isVerifyingOtp ? "Verifying..." : "Verify & Sign In"}</span>
                <CheckCircle2 size={16} />
              </button>

              {/* Resend OTP with countdown */}
              <div className="mt-4 text-center">
                {resendCooldown > 0 ? (
                  <p className="text-xs text-slate-500">
                    Resend code in <span className="font-semibold text-slate-700">{resendCooldown}s</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <RefreshCw size={12} className={isSendingOtp ? "animate-spin" : ""} />
                    <span>Resend Code</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            {/* Continue as Guest option */}
            <div className="text-center">
              <span className="text-xs text-slate-500">Just exploring?</span>
              <button
                type="button"
                onClick={handleGuestClick}
                className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition cursor-pointer"
              >
                <User size={14} className="text-slate-500" />
                <span>Continue as Guest</span>
              </button>
            </div>
          </div>

        </div>

        {/* Back Link */}
        <div className="mt-4 text-center">
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition cursor-pointer"
          >
            <ArrowLeft size={13} />
            <span>Return to Welcome Page</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
