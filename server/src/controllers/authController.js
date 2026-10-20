const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const {
  sendEmailOtp,
  sendSmsOtp,
  sendPasswordResetEmail,
} = require("../services/notificationService");

// Helper to sign JWT tokens
function generateToken(id) {
  const secret = process.env.JWT_SECRET || "smart_finance_default_secret_dev";
  return jwt.sign({ id }, secret, {
    expiresIn: "7d",
  });
}

// Helper to hash an OTP string with SHA-256
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Format user output without sensitive internals
function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name || "User",
    email: user.email || null,
    phone: user.phone || null,
    isEmailVerified: Boolean(user.isEmailVerified),
    isPhoneVerified: Boolean(user.isPhoneVerified),
    createdAt: user.createdAt,
  };
}

// Helper to normalize phone numbers without silent corruption
function normalizePhoneNumber(rawPhone) {
  if (!rawPhone || typeof rawPhone !== "string") return "";
  const trimmed = rawPhone.trim();
  // Strip spaces, dashes, parentheses
  const cleaned = trimmed.replace(/[\s\-()]/g, "");
  // Check if E.164 already
  if (cleaned.startsWith("+")) {
    return cleaned;
  }
  // Standard 10-digit number without country code: default to +91 (India) or keep as-is if country code provided
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  return `+${digits}`;
}

// 1. Password Registration
async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;

    if (!email && !phone) {
      return res.status(400).json({
        message: "Please provide either an email address or a mobile phone number",
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const cleanEmail = email ? email.trim().toLowerCase() : undefined;
    const cleanPhone = phone ? normalizePhoneNumber(phone) : undefined;

    // Check if account already exists
    const query = [];
    if (cleanEmail) query.push({ email: cleanEmail });
    if (cleanPhone) query.push({ phone: cleanPhone });

    const existingUser = await User.findOne({ $or: query }).select("+password");

    if (existingUser && existingUser.password) {
      return res.status(400).json({
        message: "An account already exists with this email or mobile number. Please log in.",
      });
    }

    const hashedPassword = await User.hashPassword(password);

    let user;
    if (existingUser) {
      // User may have been created earlier via OTP verification
      existingUser.name = name?.trim() || existingUser.name || "User";
      existingUser.password = hashedPassword;
      if (cleanEmail) existingUser.email = cleanEmail;
      if (cleanPhone) existingUser.phone = cleanPhone;
      user = await existingUser.save();
    } else {
      user = await User.create({
        name: name?.trim() || "User",
        email: cleanEmail,
        phone: cleanPhone,
        password: hashedPassword,
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      message: "Registration failed. " + (error.message || "Server error"),
    });
  }
}

// 2. Password Login
async function login(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: "Please provide your registered email/mobile number and password",
      });
    }

    const cleanIdentifier = identifier.trim();
    const isEmail = cleanIdentifier.includes("@");

    const query = isEmail
      ? { email: cleanIdentifier.toLowerCase() }
      : { phone: normalizePhoneNumber(cleanIdentifier) };

    const user = await User.findOne(query).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        message: "Invalid credentials. If you signed up via OTP, please log in using OTP.",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials. Please verify your password.",
      });
    }

    const token = generateToken(user._id);

    res.json({
      message: "Login successful",
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Login failed. Server error.",
    });
  }
}

// 3. Send OTP (Email or Mobile)
async function sendOtp(req, res) {
  try {
    const { type, target } = req.body; // type: 'email' | 'phone', target: 'user@example.com' or '+91...'

    if (!type || !["email", "phone"].includes(type)) {
      return res.status(400).json({
        message: "Type must be either 'email' or 'phone'",
      });
    }

    if (!target || typeof target !== "string" || !target.trim()) {
      return res.status(400).json({
        message: `Please enter a valid ${type === "email" ? "email address" : "phone number"}`,
      });
    }

    let cleanTarget;
    if (type === "email") {
      cleanTarget = target.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(cleanTarget)) {
        return res.status(400).json({
          message: "Please enter a valid email format (e.g. name@domain.com)",
        });
      }
    } else {
      const digitsOnly = target.trim().replace(/\D/g, "");
      if (digitsOnly.length < 10) {
        return res.status(400).json({
          message: "Please enter a valid phone number with at least 10 digits",
        });
      }
      cleanTarget = normalizePhoneNumber(target);
    }

    // Find or initialize user
    const query = type === "email" ? { email: cleanTarget } : { phone: cleanTarget };
    let user = await User.findOne(query).select(`+${type}Otp.codeHash +${type}Otp.lastSentAt`);

    // Enforce 60-second resend cooldown
    const otpState = user ? (type === "email" ? user.emailOtp : user.phoneOtp) : null;
    if (otpState && otpState.lastSentAt) {
      const secondsSinceLast = (Date.now() - new Date(otpState.lastSentAt).getTime()) / 1000;
      if (secondsSinceLast < 60) {
        const remaining = Math.ceil(60 - secondsSinceLast);
        return res.status(429).json({
          message: `Please wait ${remaining} seconds before requesting a new verification code`,
          cooldownRemaining: remaining,
        });
      }
    }

    // Generate secure 6-digit random code
    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const codeHash = hashToken(rawOtp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Dispatch OTP to provider first
    let dispatchResult;
    if (type === "email") {
      dispatchResult = await sendEmailOtp({ to: cleanTarget, code: rawOtp, expiresMinutes: 10 });
    } else {
      dispatchResult = await sendSmsOtp({ to: cleanTarget, code: rawOtp, expiresMinutes: 10 });
    }

    // If real SMS or email delivery failed, never return success
    if (!dispatchResult || !dispatchResult.delivered) {
      return res.status(502).json({
        message: dispatchResult?.error || "SMS delivery failed. Provider was unable to accept the message.",
        provider: dispatchResult?.provider || "sms",
      });
    }

    if (!user) {
      user = new User(query);
    }

    if (type === "email") {
      user.emailOtp = {
        codeHash,
        expiresAt,
        attempts: 0,
        lastSentAt: new Date(),
      };
    } else {
      user.phoneOtp = {
        codeHash,
        expiresAt,
        attempts: 0,
        lastSentAt: new Date(),
      };
    }

    await user.save();

    // Distinguish between live SMS delivery vs development simulated delivery
    const isSimulated = dispatchResult.mode === "dev-simulated";

    // SECURITY: Never include rawOtp in response body!
    res.json({
      message: isSimulated
        ? `[Dev Mode] Verification code generated for ${cleanTarget}. Check your server console.`
        : `Verification code was sent via SMS to ${cleanTarget}.`,
      expiresAt,
      cooldownSeconds: 60,
      deliveryMode: dispatchResult.mode,
      provider: dispatchResult.provider,
      target: cleanTarget,
      devNotice: isSimulated
        ? "No SMS gateway credentials configured in server .env. The OTP code is displayed in your server terminal."
        : undefined,
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({
      message: "Failed to dispatch verification code. Please try again.",
    });
  }
}

// 4. Verify OTP (Email or Mobile)
async function verifyOtp(req, res) {
  try {
    const { type, target, code, name } = req.body;

    if (!type || !["email", "phone"].includes(type)) {
      return res.status(400).json({
        message: "Type must be either 'email' or 'phone'",
      });
    }

    if (!target || !code) {
      return res.status(400).json({
        message: "Please provide both the recipient address/phone and the 6-digit code",
      });
    }

    let cleanTarget;
    if (type === "email") {
      cleanTarget = target.trim().toLowerCase();
    } else {
      cleanTarget = normalizePhoneNumber(target);
    }
    const cleanCode = code.trim();

    const query = type === "email" ? { email: cleanTarget } : { phone: cleanTarget };
    const user = await User.findOne(query).select(`+${type}Otp.codeHash +${type}Otp.expiresAt +${type}Otp.attempts`);

    if (!user) {
      return res.status(400).json({
        message: "No verification request found for this recipient. Please request a new code.",
      });
    }

    const otpState = type === "email" ? user.emailOtp : user.phoneOtp;

    if (!otpState || !otpState.codeHash) {
      return res.status(400).json({
        message: "No active verification code found. Please request a new one.",
      });
    }

    // Check maximum attempts (max 5)
    if (otpState.attempts >= 5) {
      return res.status(429).json({
        message: "Too many failed verification attempts. Please request a new code.",
      });
    }

    // Check expiration
    if (new Date() > new Date(otpState.expiresAt)) {
      return res.status(400).json({
        message: "Verification code has expired. Please request a fresh code.",
      });
    }

    // Check hash
    const candidateHash = hashToken(cleanCode);
    if (candidateHash !== otpState.codeHash) {
      otpState.attempts = (otpState.attempts || 0) + 1;
      await user.save();
      const remaining = 5 - otpState.attempts;
      return res.status(400).json({
        message: `Incorrect verification code. ${remaining > 0 ? `${remaining} attempt(s) remaining.` : "Please request a new code."}`,
      });
    }

    // Successful verification!
    if (type === "email") {
      user.isEmailVerified = true;
      user.emailOtp = undefined;
    } else {
      user.isPhoneVerified = true;
      user.phoneOtp = undefined;
    }

    if (name && (!user.name || user.name === "User")) {
      user.name = name.trim();
    }

    await user.save();

    const token = generateToken(user._id);

    res.json({
      message: "Verification successful",
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({
      message: "Verification failed. Server error.",
    });
  }
}

// 5. Request Password Reset (Forgot Password)
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Please enter your registered email address",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Generic response message to prevent account enumeration
    const genericSuccessResponse = {
      message: "If an account exists with that email address, password reset instructions have been dispatched.",
    };

    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.json(genericSuccessResponse);
    }

    // Generate secure 32-byte hex reset token
    const rawResetToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawResetToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.resetPasswordToken = {
      tokenHash,
      expiresAt,
    };

    await user.save();

    // Construct client reset URL
    const clientBase = req.headers.origin || "http://localhost:5173";
    const resetUrl = `${clientBase}/auth?token=${rawResetToken}&mode=reset`;

    await sendPasswordResetEmail({
      to: user.email,
      resetToken: rawResetToken,
      resetUrl,
    });

    // SECURITY: Never include rawResetToken in response!
    res.json(genericSuccessResponse);
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({
      message: "Failed to process password recovery request. Please try again.",
    });
  }
}

// 6. Reset Password with verified token
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        message: "Reset token and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    const candidateHash = hashToken(token.trim());

    const user = await User.findOne({
      "resetPasswordToken.tokenHash": candidateHash,
      "resetPasswordToken.expiresAt": { $gt: new Date() },
    }).select("+resetPasswordToken.tokenHash +resetPasswordToken.expiresAt");

    if (!user) {
      return res.status(400).json({
        message: "Password reset link is invalid or has expired. Please request a new recovery link.",
      });
    }

    const hashedPassword = await User.hashPassword(newPassword);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    await user.save();

    res.json({
      message: "Password has been successfully updated. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({
      message: "Failed to update password. Server error.",
    });
  }
}

// 7. Get current authenticated user details
async function getMe(req, res) {
  try {
    res.json({
      user: formatUserResponse(req.user),
    });
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(500).json({ message: "Failed to retrieve user profile" });
  }
}

module.exports = {
  register,
  login,
  sendOtp,
  verifyOtp,
  forgotPassword,
  resetPassword,
  getMe,
};

