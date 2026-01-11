"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Toolbar,
  Typography,
} from "@mui/material";
import { getPaymentMethodById } from "@/lib/api";
import { formatDate } from "@/utils/helpers";

const PaymentMethodDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("app.paymentMethodDetails");
  const locale = useLocale();
  const router = useRouter();

  const {
    data: paymentMethod,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["paymentMethodDetails", id],
    queryFn: () => getPaymentMethodById({ paymentMethodId: id }),
    enabled: !!id,
    select: (res) => res.data?.data,
  });

  if (isLoading || (!paymentMethod && !error)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !paymentMethod) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", {
            default: "Failed to load payment method details.",
          })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const dash = "-";

  const pm = paymentMethod;

  const paymentMethodRows = [
    { label: t("id"), value: pm.id ?? dash },
    { label: t("name"), value: pm.name ?? dash },
    { label: t("provider"), value: pm.provider ?? dash },
    { label: t("identifier"), value: pm.identifier ?? dash },
    { label: t("userId"), value: pm.user_id ?? dash },
    {
      label: t("createdAt"),
      value: pm.created_at ? formatDate(pm.created_at, locale) : dash,
    },
    {
      label: t("updatedAt"),
      value: pm.updated_at ? formatDate(pm.updated_at, locale) : dash,
    },
    {
      label: t("deletedAt"),
      value: pm.deleted_at
        ? formatDate(pm.deleted_at, locale)
        : t("notDeleted", { default: "Not deleted" }),
    },
    {
      label: t("logo"),
      value: pm.logo ?? dash,
    },
  ];

  const configRows =
    pm.data && typeof pm.data === "object"
      ? [
          {
            label: t("secureKey"),
            value: pm.data.secure_key ?? dash,
          },
          {
            label: t("merchantId"),
            value: pm.data.merchant_id ?? dash,
          },
          {
            label: t("terminalId"),
            value: pm.data.terminal_id ?? dash,
          },
        ]
      : [];

  const userRows = pm.user
    ? [
        { label: t("userName"), value: pm.user.name ?? dash },
        { label: t("userFullName"), value: pm.user.full_name ?? dash },
        { label: t("userPhone"), value: pm.user.phone ?? dash },
        { label: t("email"), value: pm.user.email ?? dash },
      ]
    : [];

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
          {t("title")} {pm?.name ? `- ${pm.name}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      {/* Payment method data section */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_paymentMethodData")}
        </Typography>
        <Table size="small">
          <TableBody>
            {paymentMethodRows.map((row, i) => (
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

      {/* Config data section (optional) */}
      {configRows.length > 0 && (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_configData")}
          </Typography>
          <Table size="small">
            <TableBody>
              {configRows.map((row, i) => (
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

      {/* User data section (optional) */}
      {userRows.length > 0 && (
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
      )}
    </Box>
  );
};

export default PaymentMethodDetailsPage;
