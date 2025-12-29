"use client";
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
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
  Chip,
  Button,
  Toolbar,
  TableHead,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/utils/helpers";
import { getSettlementById } from "@/lib/api";

const SettlementDetailsPage = () => {
  const { id }: { id: string } = useParams();
  const t = useTranslations("app.settlementDetails");
  const locale = useLocale();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["settlementDetails", id],
    queryFn: () => getSettlementById({ settlementId: id }),
  });

  const settlement = data?.data?.data;

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error || !settlement) {
    return (
      <div>
        {t("loadError", { default: "Failed to load settlement details." })}
      </div>
    );
  }

  const dash = "-";
  const billIssuer = settlement.bill_issuer || {};
  const user = settlement.user || {};

  // Settlement Data
  const settlementRows = [
    { label: t("reference"), value: settlement.reference || dash },
    {
      label: t("billIssuer"),
      value: locale?.startsWith("ar")
        ? billIssuer.name_ar || billIssuer.name_en || dash
        : billIssuer.name_en || billIssuer.name_ar || dash,
    },
    { label: t("totalAmount"), value: settlement.total_amount ?? dash },
    { label: t("becomAmount"), value: settlement.becom_amount ?? dash },
    { label: t("masaratAmount"), value: settlement.masarat_amount ?? dash },
    {
      label: t("createdAt"),
      value: formatDate(settlement.created_at, locale) || dash,
    },
    {
      label: t("updatedAt"),
      value: formatDate(settlement.updated_at, locale) || dash,
    },
    {
      label: t("user"),
      value: user.full_name || user.name || settlement.user_id || dash,
    },
  ];

  // Table of related invoice_payment_orders
  const invoiceOrders = Array.isArray(settlement.invoice_payment_orders)
    ? settlement.invoice_payment_orders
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
          {t("title")}{" "}
          {billIssuer
            ? `- ${
                locale?.startsWith("ar")
                  ? billIssuer.name_ar || billIssuer.name_en
                  : billIssuer.name_en || billIssuer.name_ar
              }`
            : ""}
        </Typography>
        <Button variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Toolbar>

      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_settlementData")}
        </Typography>
        <Table size="small">
          <TableBody>
            {settlementRows.map((row, i) => (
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

      <TableContainer component={Paper}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_invoices")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("invoiceNo")}</TableCell>
              <TableCell>{t("invoiceTotal")}</TableCell>
              <TableCell>{t("status")}</TableCell>
              <TableCell>{t("createdAt")}</TableCell>
              <TableCell>{t("user")}</TableCell>
              <TableCell>{t("actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoiceOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  {t("noInvoices")}
                </TableCell>
              </TableRow>
            ) : (
              invoiceOrders.map((inv: any) => (
                <TableRow key={inv.id}>
                  <TableCell>{inv.invoice_no || dash}</TableCell>
                  <TableCell>{inv.invoice_total || dash}</TableCell>
                  <TableCell>
                    <Chip
                      label={t(`statusLabels.${inv.invoice_status}`, {
                        default: inv.invoice_status,
                      })}
                      color={
                        inv.invoice_status === "PAID"
                          ? "success"
                          : inv.invoice_status === "NEW"
                          ? "default"
                          : "primary"
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {formatDate(inv.created_at, locale) || dash}
                  </TableCell>
                  <TableCell>
                    {inv.user?.full_name ||
                      inv.user?.name ||
                      inv.user_id ||
                      dash}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="text"
                      size="small"
                      onClick={() =>
                        router.push(`/${locale}/invoices/${inv.id}`)
                      }
                    >
                      {t("viewDetails")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default SettlementDetailsPage;
