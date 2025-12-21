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
import { getUserById } from "@/lib/api";
import { formatDate } from "@/utils/helpers";

const UserDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("app.userDetails");
  const locale = useLocale();
  const router = useRouter();

  const {
    data: userRes,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["userDetails", id],
    queryFn: () => getUserById({ userId: id }),
    enabled: !!id,
    select: (res) => res.data,
  });

  const user = userRes?.data;
  const dash = "-";

  if (isLoading || (!user && !error)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load user details." })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const userRows = [
    { label: t("id"), value: user.id ?? dash },
    { label: t("name"), value: user.name ?? dash },
    { label: t("fullName"), value: user.full_name ?? dash },
    { label: t("email"), value: user.email ?? dash },
    { label: t("phone"), value: user.phone ?? dash },
    {
      label: t("createdAt"),
      value: user.created_at ? formatDate(user.created_at, locale) : dash,
    },
    {
      label: t("updatedAt"),
      value: user.updated_at ? formatDate(user.updated_at, locale) : dash,
    },
    { label: t("billIssuerId"), value: user.bill_issuer_id ?? dash },
  ];

  const billIssuer = user.bill_issuer;
  const billIssuerRows = billIssuer
    ? [
        { label: t("billIssuerNameAr"), value: billIssuer.name_ar ?? dash },
        { label: t("billIssuerNameEn"), value: billIssuer.name_en ?? dash },
        { label: t("billIssuerCategory"), value: billIssuer.category ?? dash },
        { label: t("billIssuerEmail"), value: billIssuer.email ?? dash },
        {
          label: t("billIssuerAuthorizedEmployee"),
          value: billIssuer.authorized_employee ?? dash,
        },
        {
          label: t("billIssuerAuthorizedPhone"),
          value: billIssuer.authorized_phone ?? dash,
        },
      ]
    : [];

  const roles = user.roles ?? [];

  return (
    <Box sx={{ width: "100%" }}>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography sx={{ mb: 2 }} variant="h5" gutterBottom>
          {t("title")} {user?.name ? `- ${user.name}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      {/* User data section */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_userData")}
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

      {/* Bill Issuer section */}
      {billIssuerRows.length > 0 && (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_billIssuer")}
          </Typography>
          <Table size="small">
            <TableBody>
              {billIssuerRows.map((row, i) => (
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

      {/* Roles section */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_roles")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("roleId")}</TableCell>
              <TableCell>{t("roleTitle")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roles.length ? (
              roles.map((role: any) => (
                <TableRow key={role.id}>
                  <TableCell>{role.id}</TableCell>
                  <TableCell>{role.title ?? dash}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={2}>{t("noRoles")}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default UserDetailsPage;
