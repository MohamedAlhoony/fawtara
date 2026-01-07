"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Toolbar,
  Button,
  TableHead,
} from "@mui/material";
import { getRoleById } from "@/lib/api";
import { PermissionGuard } from "@/components/PermissionGuard";
import { formatDate } from "@/utils/helpers";

const RoleDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("app.roleDetails");
  const locale = useLocale();
  const router = useRouter();

  const {
    data: roleRes,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["roleDetails", id],
    queryFn: () => getRoleById({ roleId: id }),
    enabled: !!id,
    select: (res) => res.data,
  });

  const role = roleRes?.data;
  const dash = "-";

  if (isLoading || (!role && !error)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !role) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load role details." })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const roleRows = [
    { label: t("id"), value: role.id ?? dash },
    { label: t("title"), value: role.title ?? dash },
    {
      label: t("createdAt"),
      value: role.created_at ? formatDate(role.created_at, locale) : dash,
    },
    {
      label: t("updatedAt"),
      value: role.updated_at ? formatDate(role.updated_at, locale) : dash,
    },
    { label: t("userId"), value: role.user_id ?? dash },
  ];

  const user = role.user;
  const userRows = user
    ? [
        { label: t("userName"), value: user.name ?? dash },
        { label: t("userFullName"), value: user.full_name ?? dash },
        { label: t("userEmail"), value: user.email ?? dash },
        { label: t("userPhone"), value: user.phone ?? dash },
        {
          label: t("userCreatedAt"),
          value: user.created_at ? formatDate(user.created_at, locale) : dash,
        },
      ]
    : [];

  const permissions = role.permissions ?? [];

  return (
    <PermissionGuard permissions={["role_access", "role_show"]}>
      <Box sx={{ width: "100%" }}>
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography sx={{ mb: 2 }} variant="h5" gutterBottom>
            {t("titlePage")} {role?.title ? `- ${role.title}` : ""}
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant="outlined" onClick={() => router.back()}>
              {t("back", { default: "Back" })}
            </Button>
          </Box>
        </Toolbar>

        {/* Role data section */}
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_roleData")}
          </Typography>
          <Table size="small">
            <TableBody>
              {roleRows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell sx={{ width: 260, fontWeight: 600 }}>
                    {row.label}
                  </TableCell>
                  <TableCell>{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* User section */}
        {userRows.length > 0 && (
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
              {t("section_user")}
            </Typography>
            <Table size="small">
              <TableBody>
                {userRows.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell sx={{ width: 260, fontWeight: 600 }}>
                      {row.label}
                    </TableCell>
                    <TableCell>{row.value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Permissions section */}
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_permissions")}
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("permissionId")}</TableCell>
                <TableCell>{t("permissionTitle")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {permissions.length ? (
                permissions.map((perm: any) => (
                  <TableRow key={perm.id}>
                    <TableCell>{perm.id}</TableCell>
                    <TableCell>{perm.title ?? dash}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2}>{t("noPermissions")}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </PermissionGuard>
  );
};

export default RoleDetailsPage;
