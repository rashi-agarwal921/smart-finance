const nodemailer = require("nodemailer");

/**
 * Check if real SMTP credentials are provided in .env
 */
function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

/**
 * Create reusable Nodemailer transport
 */
function getEmailTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Dispatch Email OTP
 */
async function sendEmailOtp({ to, code, expiresMinutes = 10 }) {
  if (isSmtpConfigured()) {
    try {
      const transporter = getEmailTransport();
      const mailOptions = {
        from: process.env.EMAIL_FROM || '"Smart Finance" <no-reply@smartfinance.local>',
        to,
        subject: `${code} is your Smart Finance verification code`,
        text: `Your Smart Finance verification code is ${code}. It expires in ${expiresMinutes} minutes. If you did not request this, please ignore this email.`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <div style="margin-bottom: 20px;">
              <h2 style="color: #0f172a; margin: 0; font-size: 20px; font-weight: 700;">Smart Finance</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Personal Wealth & Expense Tracker</p>
            </div>
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">Here is your single-use verification code to sign in or confirm your account:</p>
            <div style="margin: 24px 0; padding: 16px; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; text-align: center;">
              <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #047857;">${code}</span>
            </div>
            <p style="color: #64748b; font-size: 12px; margin: 0;">This code is valid for ${expiresMinutes} minutes and can only be used once. Never share this code with anyone.</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log(`[SMTP-DELIVERY] Verification code sent to ${to}`);
      return { delivered: true, provider: "smtp" };
    } catch (err) {
      console.error("[SMTP-ERROR] Failed to send email via SMTP:", err.message);
      // Fallback to development console logging if SMTP fails
    }
  }

  // Development Fallback: Only allowed when not in production
  const isDevelopment = process.env.NODE_ENV !== "production";
  if (isDevelopment) {
    console.log(
      `\n\x1b[36m===================================================\x1b[0m\n` +
      `\x1b[32m[DEV-MODE EMAIL OTP DISPATCH]\x1b[0m\n` +
      `To: \x1b[1m${to}\x1b[0m\n` +
      `Verification Code: \x1b[33m\x1b[1m${code}\x1b[0m\n` +
      `Expires In: ${expiresMinutes} minutes\n` +
      `Notice: SMTP credentials not set in .env; delivered in local development mode.\n` +
      `\x1b[36m===================================================\x1b[0m\n`
    );

    return { delivered: true, mode: "dev-simulated", provider: "development-console" };
  }

  return {
    delivered: false,
    mode: "live",
    provider: "none",
    error: "Email service is not configured. Please set SMTP credentials in .env.",
  };
}

/**
 * Check if Twilio SMS credentials are provided in .env
 */
function isTwilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    (process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_MESSAGING_SERVICE_SID)
  );
}

/**
 * Dispatch Mobile SMS OTP
 */
async function sendSmsOtp({ to, code, expiresMinutes = 10 }) {
  if (isTwilioConfigured()) {
    try {
      const twilio = require("twilio");
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

      const messagePayload = {
        to,
        body: `Your Smart Finance verification code is ${code}. It expires in ${expiresMinutes} minutes. Never share this code with anyone.`,
      };

      if (process.env.TWILIO_MESSAGING_SERVICE_SID) {
        messagePayload.messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
      } else {
        messagePayload.from = process.env.TWILIO_PHONE_NUMBER;
      }

      const response = await client.messages.create(messagePayload);

      console.log(`[SMS-DELIVERY] SMS OTP accepted by Twilio. SID: ${response.sid}, Status: ${response.status}`);
      return {
        delivered: true,
        mode: "live",
        provider: "twilio",
        messageId: response.sid,
        status: response.status,
      };
    } catch (err) {
      console.error("[SMS-ERROR] Twilio dispatch failed:", err.message);
      return {
        delivered: false,
        mode: "live",
        provider: "twilio",
        error: err.message,
      };
    }
  }

  // Development Fallback: Clearly notify server terminal
  const isDevelopment = process.env.NODE_ENV !== "production";
  if (isDevelopment) {
    console.log(
      `\n\x1b[36m===================================================\x1b[0m\n` +
      `\x1b[33m[LOCAL DEV MODE - NO SMS GATEWAY CONFIGURED]\x1b[0m\n` +
      `Recipient Phone: \x1b[1m${to}\x1b[0m\n` +
      `Verification Code: \x1b[32m\x1b[1m${code}\x1b[0m\n` +
      `Expires In: ${expiresMinutes} minutes\n` +
      `Notice: Twilio credentials not set in .env.\n` +
      `Use the code above to sign in locally on localhost.\n` +
      `\x1b[36m===================================================\x1b[0m\n`
    );

    return {
      delivered: true,
      mode: "dev-simulated",
      provider: "development-console",
    };
  }

  // If in production and no SMS provider is configured, fail honestly
  return {
    delivered: false,
    mode: "live",
    provider: "none",
    error: "SMS service is not configured. Please contact support or set TWILIO credentials in .env.",
  };
}

/**
 * Dispatch Password Reset Email
 */
async function sendPasswordResetEmail({ to, resetToken, resetUrl }) {
  if (isSmtpConfigured()) {
    try {
      const transporter = getEmailTransport();
      const mailOptions = {
        from: process.env.EMAIL_FROM || '"Smart Finance" <no-reply@smartfinance.local>',
        to,
        subject: "Reset your Smart Finance password",
        text: `You requested a password reset for your Smart Finance account. Click here to reset your password: ${resetUrl}. This link expires in 15 minutes.`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <div style="margin-bottom: 20px;">
              <h2 style="color: #0f172a; margin: 0; font-size: 20px; font-weight: 700;">Smart Finance</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Password Recovery</p>
            </div>
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">We received a request to reset your password. Click the button below to choose a new password:</p>
            <div style="margin: 24px 0; text-align: center;">
              <a href="${resetUrl}" style="background-color: #059669; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">Reset Password</a>
            </div>
            <p style="color: #64748b; font-size: 12px; margin: 0;">This link is valid for 15 minutes. If you did not make this request, you can safely ignore this email.</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log(`[SMTP-DELIVERY] Password reset email sent to ${to}`);
      return { delivered: true, provider: "smtp" };
    } catch (err) {
      console.error("[SMTP-ERROR] Failed to send password reset email via SMTP:", err.message);
    }
  }

  // Development Fallback: Only allowed when not in production
  const isDevelopment = process.env.NODE_ENV !== "production";
  if (isDevelopment) {
    console.log(
      `\n\x1b[36m===================================================\x1b[0m\n` +
      `\x1b[32m[DEV-MODE PASSWORD RESET DISPATCH]\x1b[0m\n` +
      `To: \x1b[1m${to}\x1b[0m\n` +
      `Reset Link: \x1b[34m\x1b[4m${resetUrl}\x1b[0m\n` +
      `Reset Token: \x1b[33m\x1b[1m${resetToken}\x1b[0m\n` +
      `Expires In: 15 minutes\n` +
      `Notice: Delivered in local development mode.\n` +
      `\x1b[36m===================================================\x1b[0m\n`
    );

    return { delivered: true, mode: "dev-simulated", provider: "development-console" };
  }

  return {
    delivered: false,
    mode: "live",
    provider: "none",
    error: "Password reset service is not configured. Please set SMTP credentials in .env.",
  };
}

module.exports = {
  sendEmailOtp,
  sendSmsOtp,
  sendPasswordResetEmail,
};
