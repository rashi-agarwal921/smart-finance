/**
 * Centralized API configuration for Smart Finance client.
 *
 * Automatically resolves the backend API base URL:
 * 1. Reads import.meta.env.VITE_API_BASE (e.g. set in Vercel or local .env)
 * 2. Normalizes trailing slashes so `${API_BASE}/auth/...` paths never break
 * 3. Ensures the /api suffix is present without duplication:
 *    - If user provides "https://smart-finance-6z7q.onrender.com", it appends "/api"
 *    - If user provides "https://smart-finance-6z7q.onrender.com/api", it keeps it as-is
 * 4. Falls back to "http://localhost:5000/api" for local development
 */

function resolveApiBase() {
  const envBase = import.meta.env.VITE_API_BASE;
  if (!envBase || typeof envBase !== "string" || !envBase.trim()) {
    return "http://localhost:5000/api";
  }

  // Trim whitespace and remove trailing slashes
  const trimmed = envBase.trim().replace(/\/+$/, "");

  // If already ending with /api, keep it; otherwise append /api
  if (trimmed.endsWith("/api")) {
    return trimmed;
  }

  return `${trimmed}/api`;
}

export const API_BASE = resolveApiBase();
