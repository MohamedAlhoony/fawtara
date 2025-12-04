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
  Link as MuiLink,
  Button,
  Toolbar,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { getGecolTokenInfo } from "@/lib/api";
import { formatDate } from "@/utils/helpers";
import Link from "next/link";

const TokenInfoDetailsPage = () => {
  const { id }: { id: string } = useParams();
  const router = useRouter();
  const t = useTranslations("app.tokenInfoDetails");
  const locale = useLocale();

  const { data, isLoading, error } = useQuery({
    queryKey: ["gecolTokenInfo", id],
    queryFn: () => getGecolTokenInfo({ gecolToken: id }),
  });

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error) {
    return (
      <div>{t("loadError", { default: "Failed to load token info." })}</div>
    );
  }

  const info = data?.data?.data;

  // Base details rows (use all referenced fields)
  const rows = [
    { label: t("id"), value: info?.id ?? "-" },
    { label: t("code"), value: info?.code ?? "-" },
    {
      label: t("status"),
      value:
        (info?.status
          ? t(`statusLabels.${info.status}`, info.status)
          : t(`statusLabels.${info?.status || ""}`, {
              default: info?.status || "-",
            })) ||
        info?.status ||
        "-",
    },
    { label: t("package"), value: info?.package_name ?? "-" },
    {
      label: t("invoiceDetails"),
      value: info?.invoice_payment_order_id ? (
        <Link href={`/gecol/invoices/${info.invoice_payment_order_id}`}>
          <MuiLink component="span">{info.invoice_payment_order_id}</MuiLink>
        </Link>
      ) : (
        "-"
      ),
    },
    { label: t("meterNumber"), value: info?.meter_number ?? "-" },
    { label: t("bankName"), value: info?.bank_name ?? "-" },
    { label: t("accountId"), value: info?.account_id ?? "-" },
    {
      label: t("createdAt"),
      value: formatDate(info?.created_at, locale) || "-",
    },
    { label: t("referenceId"), value: info?.reference_id ?? "-" },
    { label: t("uniqueNumber"), value: info?.unique_number ?? "-" },
    { label: t("dateTimeReq"), value: info?.date_time_req ?? "-" },
    { label: t("phoneNumber"), value: info?.phone_number ?? "-" },
    ...(info?.amount != null
      ? [{ label: t("amount"), value: info?.amount }]
      : []),
  ];

  // Optional related invoice compact section
  const relatedInvoice = info?.invoice_payment_order;
  const relatedInvoiceRows = relatedInvoice
    ? [
        { label: t("invoiceNo"), value: relatedInvoice?.invoice_no ?? "-" },
        {
          label: t("invoiceTotal"),
          value: relatedInvoice?.invoice_total ?? "-",
        },
        {
          label: t("invoiceUser"),
          value:
            relatedInvoice?.user?.full_name ||
            relatedInvoice?.user?.name ||
            relatedInvoice?.user_id ||
            "-",
        },
        {
          label: t("invoiceCreatedAt"),
          value: formatDate(relatedInvoice?.created_at, locale) || "-",
        },
      ]
    : [];

  return (
    <div>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography sx={{ mb: 2 }} variant="h5" gutterBottom>
          {t("title", { default: "GECOL Token Info" })}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_details", { default: "Details" })}
        </Typography>
        <Table size="small">
          <TableBody>
            {rows.map((row, i) => (
              <TableRow key={i}>
                <TableCell sx={{ width: 240, fontWeight: 600 }}>
                  {row.label}
                </TableCell>
                <TableCell>{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {relatedInvoiceRows.length ? (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_relatedInvoice", { default: "Related Invoice" })}
          </Typography>
          <Table size="small">
            <TableBody>
              {relatedInvoiceRows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell sx={{ width: 240, fontWeight: 600 }}>
                    {row.label}
                  </TableCell>
                  <TableCell>{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}
    </div>
  );
};

export default TokenInfoDetailsPage;
