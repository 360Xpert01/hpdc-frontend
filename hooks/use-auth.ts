"use client";

import { useAppSelector } from "@/redux/store";

export type HpdcUser = {
  id: number;
  email: string;
  role: "admin" | "company";
  account_type: "company" | "individual";
  name?: string;
  company_name?: string;
  onboarding_completed?: boolean;
};

interface UseAuthReturn {
  isAuthenticated: boolean;
  user: HpdcUser | null;
  isLoading: boolean;
  refreshAuth: () => void;
}

/**
 * Auth state sourced purely from Redux (redux-persist whitelists the login slice).
 * The BE sets an HttpOnly auth_token cookie — JS cannot read it — so we store
 * user metadata in Redux after login and rely on redux-persist to survive refreshes.
 * The HttpOnly cookie authenticates API requests (axiosInstance withCredentials:true);
 * Redux holds display-state. proxy.ts gates protected routes by cookie presence.
 */
export function useAuth(): UseAuthReturn {
  const { reduxUser, reduxToken } = useAppSelector((state) => ({
    reduxUser: state.login.user,
    reduxToken: state.login.token,
  }));

  return {
    isAuthenticated: Boolean(reduxUser && reduxToken),
    user: reduxUser as HpdcUser | null,
    isLoading: false,
    refreshAuth: () => {},
  };
}
