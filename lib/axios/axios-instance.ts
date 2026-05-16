import axios from "axios";
import { getToken } from "@/lib//cookie/cookie";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://next-boiler-backend-jffr-611rh8w6g.vercel.app/api/";

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Enable sending cookies with cross-origin requests
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry and migration-required redirects
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      const locale = currentPath.split("/")[1] || "ar";

      // 403 PASSWORD_RESET_REQUIRED — migrated user has no usable password.
      // Redirect to forgot-password, pre-filling email + showing a migration banner.
      if (
        error.response?.status === 403 &&
        error.response?.data?.reason === "PASSWORD_RESET_REQUIRED"
      ) {
        // Extract the email that was submitted so forgot-password can pre-fill it.
        let email: string | null = null;
        try {
          const requestData = error.config?.data;
          if (requestData) {
            const parsed =
              typeof requestData === "string" ? JSON.parse(requestData) : requestData;
            email = parsed?.email ?? null;
          }
        } catch {
          // Malformed request body — ignore; user will type email manually
        }

        if (email) {
          sessionStorage.setItem("hpdc_migrated_email", email);
        }
        sessionStorage.setItem("hpdc_migration_banner", "true");
        window.location.href = `/${locale}/forgot`;
        return Promise.reject(error);
      }

      // 401 — token expired or invalid: clear and redirect to login
      if (error.response?.status === 401) {
        // Don't redirect if already on auth or public routes
        const publicRoutes = ["/login", "/signup", "/users", "/forgot", "/reset", "/otp"];
        const isPublicRoute = publicRoutes.some((route) => currentPath.includes(route));
        const isHomePage =
          currentPath === `/${locale}` ||
          currentPath === `/${locale}/` ||
          currentPath === `/${locale}/home`;

        if (!isPublicRoute && !isHomePage) {
          import("@/lib/cookie/cookie").then(({ removeToken }) => {
            removeToken();
            window.location.href = `/${locale}/login`;
          });
        }
      }
    }

    return Promise.reject(error);
  }
);
