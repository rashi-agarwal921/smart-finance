import { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import AuthPage from "./components/AuthPage";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppContent() {
  const { continueAsGuest, isAuthenticated } = useAuth();

  // Simple, zero-dependency browser history routing
  const [currentRoute, setCurrentRoute] = useState(() => {
    const pathname = window.location.pathname.toLowerCase();
    if (pathname === "/dashboard") return "dashboard";
    if (pathname === "/auth") return "auth";
    return "landing";
  });

  // Listen to browser Back and Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname === "/dashboard") setCurrentRoute("dashboard");
      else if (pathname === "/auth") setCurrentRoute("auth");
      else setCurrentRoute("landing");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Programmatic navigation without full browser reloads
  const navigate = (destination) => {
    let targetPath = "/";
    if (destination === "dashboard") targetPath = "/dashboard";
    else if (destination === "auth") targetPath = "/auth";

    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setCurrentRoute(destination);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (currentRoute === "dashboard") {
    return (
      <Dashboard 
        onNavigateHome={() => navigate("landing")} 
        onNavigateAuth={() => navigate("auth")}
      />
    );
  }

  if (currentRoute === "auth") {
    return (
      <AuthPage
        onNavigateHome={() => navigate("landing")}
        onAuthSuccess={() => navigate("dashboard")}
        onContinueGuest={() => {
          continueAsGuest();
          navigate("dashboard");
        }}
      />
    );
  }

  return (
    <LandingPage 
      onGetStarted={() => navigate("auth")} 
      onContinueAsGuest={() => {
        continueAsGuest();
        navigate("dashboard");
      }}
      onLogin={() => navigate("auth")} 
      onStartNow={() => navigate("dashboard")}
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
