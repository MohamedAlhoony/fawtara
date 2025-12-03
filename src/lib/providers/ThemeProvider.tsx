"use client";
import {
  createContext,
  useMemo,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { createTheme, ThemeProvider } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { getCookie, setCookie } from "@/utils/cookie";
import { useLocale } from "next-intl";
const ThemeModeContext = createContext({
  toggleColorMode: () => {},
  mode: "light",
});

export const useThemeMode = () => useContext(ThemeModeContext);

export default function ThemeContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const locale = useLocale();
  useEffect(() => {
    // Only read the cookie after the component has mounted
    const themeCookie = getCookie("theme");
    if (themeCookie === "dark") {
      setMode("dark");
    } else {
      setMode("light");
    }
  }, []);
  const toggleColorMode = () => {
    if (mode === "dark") {
      setMode("light");
      setCookie("theme", "light", { expires: 365 });
    } else {
      setMode("dark");
      setCookie("theme", "dark", { expires: 365 });
    }
  };
  const theme = useMemo(
    () =>
      createTheme({
        direction: locale === "ar" ? "rtl" : "ltr",
        palette: {
          mode,
          primary: {
            main: mode === "light" ? "#1a71fc" : "#004bc4", // Set your primary color here (e.g., blue)
          },
          secondary: {
            main: "#dc004e", // You can also define the secondary color
          },
        },
        typography: {
          fontFamily: "var(--font-tajawal)!important", // or var(--font-roboto)
        },
      }),
    [mode]
  );
  return (
    <ThemeModeContext.Provider value={{ toggleColorMode, mode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
