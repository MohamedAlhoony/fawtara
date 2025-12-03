"use client";

import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import Image from "next/image";
import { useAuth } from "@/lib/providers/AuthProvider";
import { useUser } from "@/lib/providers/UserProvider";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { verifyPassword } from "@/lib/api";

interface SleepModeOverlayProps {
  show: boolean;
  onUnlock: () => void;
}

export const SleepModeOverlay: React.FC<SleepModeOverlayProps> = ({
  show,
  onUnlock,
}) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const { logout } = useAuth();
  const t = useTranslations("app");
  const locale = useLocale();
  const router = useRouter();

  if (!show) return null;

  const handleUnlock = async () => {
    if (!password) {
      setError(t("sleepMode.passwordRequired"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Verify password using the dedicated endpoint
      const response = await verifyPassword({ password });

      if (response.data?.success && response.data?.data?.verified) {
        // Password is correct, unlock
        setPassword("");
        onUnlock();
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message?.ar ||
          err?.response?.data?.message?.en ||
          t("sleepMode.incorrectPassword") ||
          "Incorrect password"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleUnlock();
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: "url(/images/sleepmodebackground.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(3px)",
      }}
    >
      <Paper
        elevation={10}
        sx={{
          borderRadius: 3,
          width: "100%",
          maxWidth: "400px",
          px: 4,
          py: 4,
          boxSizing: "border-box",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Image
            priority
            src="/images/logo.png"
            alt="logo"
            width={200}
            height={1}
            style={{
              width: "70%",
              height: "auto",
              display: "block",
              margin: "0 auto",
            }}
          />

          <Typography
            variant="h5"
            sx={{
              fontWeight: "700",
              marginY: 2,
              textAlign: "center",
            }}
          >
            {t("sleepMode.title") || "Sleep Mode"}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              textAlign: "center",
              mb: 2,
            }}
          >
            {t("sleepMode.message") ||
              "The system has been locked due to inactivity. Please enter your password to continue."}
          </Typography>

          {user?.phoneNumber && (
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {user.phoneNumber}
            </Typography>
          )}

          <TextField
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            onKeyPress={handleKeyPress}
            label={t("sleepMode.passwordLabel") || "Password"}
            type={showPassword ? "text" : "password"}
            variant="outlined"
            fullWidth
            autoFocus
            error={!!error}
            helperText={error}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={togglePasswordVisibility}
                    edge="end"
                    aria-label="toggle password visibility"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            onClick={handleUnlock}
            variant="contained"
            color="primary"
            fullWidth
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading
              ? t("sleepMode.unlocking") || "Unlocking..."
              : t("sleepMode.unlockButton") || "Unlock"}
          </Button>

          <Button
            onClick={() => {
              // Clear sleep mode state from localStorage before logout
              if (typeof window !== "undefined") {
                localStorage.removeItem("sleepModeActive");
              }
              logout();
              router.push(`/${locale}/login`);
            }}
            variant="outlined"
            color="error"
            fullWidth
            sx={{ mt: 1 }}
          >
            {t("sleepMode.logoutButton") || "Logout"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};
