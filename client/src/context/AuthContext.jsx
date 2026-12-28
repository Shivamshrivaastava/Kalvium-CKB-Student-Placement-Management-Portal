import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider, firebaseConfigured } from "../services/firebase";
import api from "../services/api";
const C = createContext(null);
export const useAuth = () => useContext(C);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const result = await api.get("/auth/me");
        setUser({ ...u, staff: result.data.user });
        setError("");
      } catch (e) {
        await signOut(auth);
        setUser(null);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    });
  }, []);
  const login = async () => {
    setError("");
    if (!firebaseConfigured)
      throw new Error(
        "Firebase client configuration is missing. Set VITE_FIREBASE_* variables.",
      );
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };
  const logout = async () => {
    if (auth) await signOut(auth);
    setUser(null);
  };
  return (
    <C.Provider
      value={{ user, loading, error, login, logout, firebaseConfigured }}
    >
      {children}
    </C.Provider>
  );
}
