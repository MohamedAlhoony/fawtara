"use client";
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  // direction: "rtl",
  palette: {
    mode: "light",
    primary: {
      main: "#1976d2", // Set your primary color here (e.g., blue)
    },
    secondary: {
      main: "#dc004e", // You can also define the secondary color
    },
  },
  typography: {
    fontFamily: "var(--font-tajawal)", // or var(--font-roboto)
  },
});

export default theme;
