// api.ts
import axios from "axios";
import { redirect } from "next/navigation";
import { deleteCookie } from "@/utils/cookie";
import { navigate } from "@/lib/actions";
import { toast } from "react-toastify";
// export const apiUrl = "http://160.19.97.180:3030";
export const apiUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
const api = axios.create({
  baseURL: apiUrl,
});

// Add a request interceptor to set Accept-Language header
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const locale = window.location.pathname.split("/")[1] || "ar";
      config.headers["Accept-Language"] = locale === "en" ? "en" : "ar";
    } else {
      config.headers["Accept-Language"] = "ar"; // Default to "ar" on server
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper function to translate PDF sanitization error
function translatePDFError(msg: string, locale: string) {
  if (msg === "PDF sanitization failed" && locale === "ar") {
    return "فشل فحص ملف PDF";
  }
  return msg;
}

// Add a response interceptor
api.interceptors.response.use(
  (response) => {
    // If the response is successful, check the request method
    const method = response.config.method?.toUpperCase();
    if (method !== "GET" && response?.data?.message) {
      let locale = "ar";
      if (typeof window !== "undefined") {
        locale = window.location.pathname.split("/")[1] || "ar";
      }
      if (Array.isArray(response.data.message)) {
        response.data.message.forEach((msg: string) => {
          toast.success(translatePDFError(msg, locale));
        });
      } else if (response.data.message) {
        toast.success(translatePDFError(response.data.message, locale));
      }
    }
    return response;
  },
  (error) => {
    const method = error?.config?.method?.toUpperCase();
    const status = error?.response?.status;
    let locale = "ar";
    if (typeof window !== "undefined") {
      locale = window.location.pathname.split("/")[1] || "ar";
    }
    // For GET requests with 403, do not show toast error
    if (!(method === "GET" && status === 403)) {
      if (error?.response?.data?.message) {
        if (Array.isArray(error.response.data.message)) {
          error.response.data.message.forEach((msg: string) => {
            toast.error(translatePDFError(msg, locale));
          });
        } else {
          toast.error(translatePDFError(error.response.data.message, locale));
        }
      } else {
        toast.error(error.message);
      }
    }
    // Check if the response status is 401 (Unauthorized)
    if (status === 401) {
      const locale =
        typeof window !== "undefined"
          ? window.location.pathname.split("/")[1] || "ar" // Extract the locale from the current path
          : "ar"; // Default to "en" if window is undefined
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : ""; // Get the current pathname
      // Perform logout logic (e.g., clear tokens, redirect to login page)
      if (!currentPath.includes("/login")) {
        deleteCookie("authToken"); // Clear token from cookies
        deleteCookie("expiresIn"); // Clear expiration time
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

export default api;
