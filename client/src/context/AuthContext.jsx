import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const API_BASE = "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("smart_finance_token"));
  const [isGuest, setIsGuest] = useState(() => {
    return !localStorage.getItem("smart_finance_token") && 
      sessionStorage.getItem("smart_finance_guest_mode") === "true";
  });
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on initial load
  useEffect(() => {
    let isMounted = true;
    const storedToken = localStorage.getItem("smart_finance_token");

    if (storedToken) {
      fetch(`${API_BASE}/auth/me`, {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      })
        .then(async (res) => {
          if (!res.ok) {
            throw new Error("Invalid session token");
          }
          const data = await res.json();
          if (isMounted) {
            setUser(data.user);
            setIsGuest(false);
            sessionStorage.removeItem("smart_finance_guest_mode");
          }
        })
        .catch(() => {
          // Token expired or invalid
          if (isMounted) {
            localStorage.removeItem("smart_finance_token");
            setToken(null);
            setUser(null);
          }
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Login handler
  function login(newToken, newUser) {
    localStorage.setItem("smart_finance_token", newToken);
    sessionStorage.removeItem("smart_finance_guest_mode");
    setToken(newToken);
    setUser(newUser);
    setIsGuest(false);
  }

  // Logout handler
  function logout() {
    localStorage.removeItem("smart_finance_token");
    sessionStorage.removeItem("smart_finance_guest_mode");
    setToken(null);
    setUser(null);
    setIsGuest(false);
  }

  // Enter guest mode
  function continueAsGuest() {
    sessionStorage.setItem("smart_finance_guest_mode", "true");
    setIsGuest(true);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isGuest,
        isLoading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
        continueAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
