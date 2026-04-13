import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@workspace/api-client-react";

interface AuthState {
  userId: number | null;
  setUserId: (id: number | null) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      setUserId: (id) => set({ userId: id }),
      logout: () => set({ userId: null }),
    }),
    {
      name: "campus-connect-auth",
    }
  )
);
