"use client";

import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import { Lock } from "@mui/icons-material";
import { useUser } from "@/lib/providers/UserProvider";
import { useTranslations } from "next-intl";

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: string;
  permissions?: string[];
  fallback?: React.ReactNode;
}

/**
 * PermissionGuard component - Protects page content based on user permissions
 *
 * Usage:
 * ```tsx
 * // Single permission
 * <PermissionGuard permission={FrontendPermissions.USERS_VIEW}>
 *   <YourPageContent />
 * </PermissionGuard>
 *
 * // Multiple permissions (user needs ANY of them)
 * <PermissionGuard permissions={[FrontendPermissions.USERS_VIEW, FrontendPermissions.USERS_EDIT]}>
 *   <YourPageContent />
 * </PermissionGuard>
 * ```
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  permissions,
  fallback,
}) => {
  const { hasPermission, hasAnyPermission } = useUser();
  const t = useTranslations("app");

  // Validate that either permission or permissions is provided
  if (!permission && !permissions) {
    console.error(
      "PermissionGuard: Either permission or permissions prop must be provided"
    );
    return null;
  }

  // Check permissions - if permissions array is provided, check if user has any of them
  const hasAccess = permissions
    ? hasAnyPermission(permissions)
    : hasPermission(permission!);

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
          padding: 3,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            textAlign: "center",
            maxWidth: 500,
          }}
        >
          <Lock
            sx={{
              fontSize: 64,
              color: "error.main",
              mb: 2,
            }}
          />
          <Typography variant="h5" gutterBottom color="error">
            {t("common.accessDenied") || "Access Denied"}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t("common.noPermission") ||
              "You don't have permission to access this page."}
          </Typography>
        </Paper>
      </Box>
    );
  }

  return <>{children}</>;
};
