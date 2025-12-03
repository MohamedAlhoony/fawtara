"use client";

import React, { ReactNode } from "react";
import { ToastContainer, ToastContainerProps } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; // Import default styles
import { useThemeMode } from "@/lib/providers/ThemeProvider"; // Import your theme provider
import { useLocale } from "next-intl";
interface ToastProviderProps {
  children: ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const { mode } = useThemeMode(); // Get the current theme from Material-UI
  const locale = useLocale(); // Get the current locale
  // Toast configuration
  const toastConfig: ToastContainerProps = {
    position: locale === "ar" ? "top-right" : "top-left", // Position based on locale
    autoClose: 3000, // Auto close after 3 seconds
    hideProgressBar: true,
    newestOnTop: true,
    closeOnClick: true,
    rtl: locale === "ar", // Set RTL if the locale is Arabic
    pauseOnFocusLoss: true,
    draggable: true,
    pauseOnHover: true,
    theme: mode, // Apply theme mode
  };

  return (
    <div>
      <ToastContainer {...toastConfig} />
      {children}
    </div>
  );
};
