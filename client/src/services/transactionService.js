/**
 * Transparent transaction service handling data operations for both
 * authenticated accounts (MongoDB API via JWT) and guest sessions (browser localStorage).
 */

const API_BASE = "http://localhost:5000/api";
const GUEST_STORAGE_KEY = "smart_finance_guest_txs";

// --- GUEST LOCALSTORAGE HELPERS ---

export function getGuestTransactions() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read guest transactions from localStorage:", err);
    return [];
  }
}

export function saveGuestTransactions(txs) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(txs));
  } catch (err) {
    console.error("Failed to save guest transactions to localStorage:", err);
  }
}

export function clearGuestTransactions() {
  localStorage.removeItem(GUEST_STORAGE_KEY);
}

// --- UNIFIED CRUD OPERATIONS ---

/**
 * Fetch all transactions
 */
export async function fetchTransactions({ token, isGuest }) {
  if (isGuest || !token) {
    // Return sorted guest transactions
    const guestData = getGuestTransactions();
    return guestData.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
  }

  const response = await fetch(`${API_BASE}/transactions`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || `Server returned HTTP ${response.status}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Create a new transaction
 */
export async function createTransaction(payload, { token, isGuest }) {
  if (isGuest || !token) {
    const newDoc = {
      _id: "guest_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      type: payload.type,
      amount: Number(payload.amount),
      category: payload.category.trim(),
      description: payload.description.trim(),
      date: payload.date ? new Date(payload.date).toISOString() : new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isGuestRecord: true,
    };

    const current = getGuestTransactions();
    saveGuestTransactions([newDoc, ...current]);
    return newDoc;
  }

  const response = await fetch(`${API_BASE}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to create transaction");
  }
  return data;
}

/**
 * Update an existing transaction
 */
export async function updateTransaction(id, payload, { token, isGuest }) {
  if (isGuest || !token) {
    const current = getGuestTransactions();
    const index = current.findIndex((t) => t._id === id);
    if (index === -1) {
      throw new Error("Guest transaction not found");
    }

    const updatedDoc = {
      ...current[index],
      type: payload.type,
      amount: Number(payload.amount),
      category: payload.category.trim(),
      description: payload.description.trim(),
      date: payload.date ? new Date(payload.date).toISOString() : current[index].date,
      updatedAt: new Date().toISOString(),
    };

    current[index] = updatedDoc;
    saveGuestTransactions(current);
    return updatedDoc;
  }

  const response = await fetch(`${API_BASE}/transactions/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to update transaction");
  }
  return data;
}

/**
 * Delete a transaction
 */
export async function deleteTransaction(id, { token, isGuest }) {
  if (isGuest || !token) {
    const current = getGuestTransactions();
    const filtered = current.filter((t) => t._id !== id);
    saveGuestTransactions(filtered);
    return { id };
  }

  const response = await fetch(`${API_BASE}/transactions/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || "Failed to delete transaction");
  }
  return { id };
}

/**
 * Bulk import local guest transactions into an authenticated account
 */
export async function importGuestTransactions(transactions, token) {
  if (!token) {
    throw new Error("Authentication token required for import");
  }

  const response = await fetch(`${API_BASE}/transactions/bulk-import`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ transactions }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to import guest records");
  }

  // Clear local guest storage ONLY on confirmed successful import
  clearGuestTransactions();
  return data;
}

/**
 * Check if unassigned legacy records exist in the database
 */
export async function checkLegacyStatus(token) {
  if (!token) return { unassignedCount: 0 };
  const response = await fetch(`${API_BASE}/transactions/legacy-status`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) return { unassignedCount: 0 };
  return response.json();
}

/**
 * Claim unassigned legacy records into authenticated user account
 */
export async function claimLegacyTransactions(token) {
  if (!token) throw new Error("Authentication required");
  const response = await fetch(`${API_BASE}/transactions/claim-legacy`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to claim legacy records");
  }
  return data;
}

