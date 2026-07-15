import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "user";

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error("[Auth] Failed to parse stored user:", err);
    // Corrupted data shouldn't stick around
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(readStoredUser);

  // Keep auth state in sync if the user logs out/in from another tab
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === STORAGE_KEY) {
        setUserState(e.newValue ? JSON.parse(e.newValue) : null);
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function login(userData) {
    console.log("[Auth] Logging in:", userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUserState(userData);
  }

  function logout() {
    console.log("[Auth] Logging out");
    localStorage.removeItem(STORAGE_KEY);
    setUserState(null);
    // If you add other user-scoped state later (cart, meal plan cache, etc.)
    // clear it here too so nothing from the old session leaks into the next login.
  }

  function updateUser(userData) {
    console.log("[Auth] Updating stored user:", userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUserState(userData);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}