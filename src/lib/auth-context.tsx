import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { auth, db } from "@/lib/firebase";

type Role = "admin" | "user";

type AuthState = {
  user: User | null;
  role: Role | null;
  loading: boolean;
};

const AuthContext = createContext<AuthState>({ user: null, role: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, role: null, loading: true });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, role: null, loading: false });
        return;
      }
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      let role: Role;
      if (snap.exists()) {
        role = (snap.data().role as Role) ?? "user";
      } else {
        // No profile doc yet — e.g. the user was created outside the signup flow
        // (Firebase console, a failed signup write). Self-heal it on first login.
        role = "user";
        await setDoc(ref, { email: user.email, role, createdAt: serverTimestamp() });
      }
      setState({ user, role, loading: false });
    });
    return unsubscribe;
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
