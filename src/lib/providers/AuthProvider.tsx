"use client"; // Required if using Next.js App Router

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { getCookie, setCookie, deleteCookie } from "@/utils/cookie";
import api from "@/lib/axios"; // Import your Axios instance
import { Box, CircularProgress } from "@mui/material";

// Define the shape of the AuthContext
interface AuthContextType {
  token: string | null;
  login: (token: string, expiresIn: number) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider props
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadToken = async () => {
      try {
        const savedToken = getCookie("authToken");
        const expiresIn = getCookie("expiresIn");

        if (savedToken && expiresIn && isTokenValid(expiresIn)) {
          setToken(savedToken);
          api.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`; // Set token in Axios
        } else {
          logout(); // If the token is invalid or expired, log out the user
        }
      } catch (error) {
        console.error("Failed to load token from cookies:", error);
      } finally {
        setLoading(false);
      }
    };

    loadToken();
  }, []);

  const login = async (newToken: string, expiresIn: number) => {
    try {
      const expirationTime = Math.floor(Date.now() / 1000) + expiresIn; // Current time + expiresIn (in seconds)
      setCookie("authToken", newToken, { expires: 365 });
      setCookie("expiresIn", expirationTime.toString(), { expires: 365 });
      setToken(newToken);
      api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`; // Set token in Axios
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const logout = () => {
    try {
      deleteCookie("authToken");
      deleteCookie("expiresIn");
      setToken(null);
      delete api.defaults.headers.common["Authorization"]; // Remove token from Axios
      // Clear sleep mode state from localStorage on logout
      if (typeof window !== "undefined") {
        localStorage.removeItem("sleepModeActive");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isTokenValid = (expiresIn: string): boolean => {
    const expirationTime = parseInt(expiresIn, 10);
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    return currentTime < expirationTime; // Token is valid if current time is less than expiration time
  };
  if (loading) {
    // Show a loader while fetching user data
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  return (
    <AuthContext.Provider
      value={{ token, login, logout, loading, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook with context type safety
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
