"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Toolbar,
  Button,
} from "@mui/material";
import { getCashCollectionById, downloadCashCollection } from "@/lib/api";
import { formatDate } from "@/utils/helpers";

const CashCollectionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("app.cashCollectionDetails");
  const locale = useLocale();
  const router = useRouter();

  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);

  const {
    data: collection,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["cashCollectionDetails", id],
    queryFn: () => getCashCollectionById({ id }),
    enabled: !!id,
    select: (res) => res.data?.data,
  });

  const dash = "-";

  const handleExportExcel = async () => {
    if (!collection) return;
    setLoadingExcel(true);
    try {
      const exportData = [
        {
          [t("id")]: collection.id,
          [t("reference")]: collection.reference,
          [t("user")]:
            collection.user?.full_name || collection.user?.name || "N/A",
          [t("collectedFromUser")]:
            collection.collected_from_user?.full_name ||
            collection.collected_from_user?.name ||
            "N/A",
          [t("totalAmount")]: collection.total_amount,
          [t("collectedAmount")]: collection.collected_amount,
          [t("becomAmount")]: collection.becom_amount,
          [t("masaratAmount")]: collection.masarat_amount,
          [t("status")]: t(collection.status),
          [t("createdAt")]: collection.created_at,
          [t("updatedAt")]: collection.updated_at,
        },
      ];

      // same CSV export approach as per-item export in list page
      const csv =
        "\uFEFF" +
        Object.keys(exportData[0] || {}).join(",") +
        "\n" +
        exportData.map((row: any) => Object.values(row).join(",")).join("\n");

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cash-collection-${collection.reference}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setLoadingExcel(false);
    }
  };

  const handleExportPdf = async () => {
    if (!collection) return;
    setLoadingPdf(true);
    try {
      const res = await downloadCashCollection({
        id: String(collection.id),
      });
      const blob = res?.data;
      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `cash-collection-${collection.id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      }
    } finally {
      setLoadingPdf(false);
    }
  };

  if (isLoading || (!collection && !isError)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !collection) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", {
            default: "Failed to load cash collection details.",
          })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const mainRows = [
    { label: t("id"), value: collection.id ?? dash },
    { label: t("reference"), value: collection.reference ?? dash },
    { label: t("status"), value: t(collection.status) },
    { label: t("totalAmount"), value: collection.total_amount ?? dash },
    {
      label: t("collectedAmount"),
      value: collection.collected_amount ?? dash,
    },
    { label: t("becomAmount"), value: collection.becom_amount ?? dash },
    { label: t("masaratAmount"), value: collection.masarat_amount ?? dash },
    {
      label: t("createdAt"),
      value: collection.created_at
        ? formatDate(collection.created_at, locale)
        : dash,
    },
    {
      label: t("updatedAt"),
      value: collection.updated_at
        ? formatDate(collection.updated_at, locale)
        : dash,
    },
  ];

  const userRows = collection.user
    ? [
        { label: t("userId"), value: collection.user.id ?? dash },
        { label: t("userName"), value: collection.user.name ?? dash },
        {
          label: t("userFullName"),
          value: collection.user.full_name ?? dash,
        },
        { label: t("userPhone"), value: collection.user.phone ?? dash },
        { label: t("userEmail"), value: collection.user.email ?? dash },
      ]
    : [];

  const collectedFromUserRows = collection.collected_from_user
    ? [
        {
          label: t("collectedFromUserId"),
          value: collection.collected_from_user.id ?? dash,
        },
        {
          label: t("collectedFromUserName"),
          value: collection.collected_from_user.name ?? dash,
        },
        {
          label: t("collectedFromUserFullName"),
          value: collection.collected_from_user.full_name ?? dash,
        },
        {
          label: t("collectedFromUserPhone"),
          value: collection.collected_from_user.phone ?? dash,
        },
        {
          label: t("collectedFromUserEmail"),
          value: collection.collected_from_user.email ?? dash,
        },
      ]
    : [];

  const invoices = collection.invoice_payment_orders ?? [];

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
          {t("title")} {collection.reference ? `- ${collection.reference}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
          <Button
            variant="outlined"
            onClick={handleExportExcel}
            disabled={loadingExcel}
          >
            {loadingExcel ? <CircularProgress size={18} /> : t("exportExcel")}
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleExportPdf}
            disabled={loadingPdf}
          >
            {loadingPdf ? (
              <CircularProgress size={18} sx={{ color: "white" }} />
            ) : (
              t("exportPDF")
            )}
          </Button>
        </Box>
      </Toolbar>

      {/* Main collection data */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_main")}
        </Typography>
        <Table size="small">
          <TableBody>
            {mainRows.map((row, idx) => (
              <TableRow key={idx}>
                <TableCell sx={{ width: 260, fontWeight: 600 }}>
                  {row.label}
                </TableCell>
                <TableCell>{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* User data */}
      {userRows.length > 0 && (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_user")}
          </Typography>
          <Table size="small">
            <TableBody>
              {userRows.map((row, idx) => (
                <TableRow key={idx}>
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

      {/* Collected-from user data */}
      {collectedFromUserRows.length > 0 && (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_collectedFromUser")}
          </Typography>
          <Table size="small">
            <TableBody>
              {collectedFromUserRows.map((row, idx) => (
                <TableRow key={idx}>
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

      {/* Invoice payment orders */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_invoices")}
        </Typography>
        {invoices.length ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("invoiceId")}</TableCell>
                <TableCell>{t("invoiceNo")}</TableCell>
                <TableCell>{t("invoiceTotal")}</TableCell>
                <TableCell>{t("invoiceStatus")}</TableCell>
                <TableCell>{t("paidAt")}</TableCell>
                <TableCell>{t("settlementReference")}</TableCell>
                <TableCell>{t("billIssuerName")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.map((inv: any) => (
                <TableRow key={inv.id}>
                  <TableCell>{inv.id ?? dash}</TableCell>
                  <TableCell>{inv.invoice_no ?? dash}</TableCell>
                  <TableCell>{inv.invoice_total ?? dash}</TableCell>
                  <TableCell>{inv.invoice_status ?? dash}</TableCell>
                  <TableCell>
                    {inv.paid_at ? formatDate(inv.paid_at, locale) : dash}
                  </TableCell>
                  <TableCell>{inv.settlement?.reference ?? dash}</TableCell>
                  <TableCell>
                    {inv.bill_issuer?.name_ar ||
                      inv.bill_issuer?.name_en ||
                      dash}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Box sx={{ px: 2, py: 2 }}>
            <Typography>
              {t("noInvoices", { default: "No invoices found." })}
            </Typography>
          </Box>
        )}
      </TableContainer>
    </Box>
  );
};

export default CashCollectionDetailsPage;
