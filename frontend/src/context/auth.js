import { createContext, useContext } from "react";

export const AuthContext = createContext();

/**
 * Convenience hook — throws if used outside AuthProvider.
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
