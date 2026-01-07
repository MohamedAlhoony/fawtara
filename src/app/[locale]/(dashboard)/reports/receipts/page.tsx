"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Pagination,
  Toolbar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";
import { useTranslations } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";
import { useLocale } from "use-intl";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { formatDate } from "@/utils/helpers";
import { InvoiceStatusType } from "@/lib/api";
import {
  getInvoicePaymentOrderList,
  getInvoicePaymentOrderListByInvoiceNo,
  getFullAmountWithCommissions,
} from "@/lib/api";
import { Add } from "@mui/icons-material";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.collections");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // filters + pagination from URL
  const [page, setPage] = useState(Number(searchParams.get("page") || 1)); // API is 1-based
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("rowsPerPage") || 10)
  );
  const [fromDate, setFromDate] = useState<string>(
    searchParams.get("fromDate") || ""
  );
  const [toDate, setToDate] = useState<string>(
    searchParams.get("toDate") || ""
  );
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatusType | "">(
    (searchParams.get("invoiceStatus") as InvoiceStatusType) || ""
  );
  const [invoiceNo, setInvoiceNo] = useState<string>(
    searchParams.get("invoiceNo") || ""
  );
  const [doesNotHaveSettlement, setDoesNotHaveSettlement] = useState(
    searchParams.get("doesNotHaveSettlement") || ""
  );
  const [hasSettlement, setHasSettlement] = useState(
    searchParams.get("hasSettlement") || ""
  );
  const [debouncedInvoiceNo, setDebouncedInvoiceNo] = useState(invoiceNo);

  // Dialog state for full amount with commissions
  const [openFullAmountDialog, setOpenFullAmountDialog] = useState(false);
  const [fullAmountData, setFullAmountData] = useState<any>(null);
  const [loadingFullAmount, setLoadingFullAmount] = useState(false);

  // debounce invoiceNo
  useEffect(() => {
    const h = setTimeout(() => setDebouncedInvoiceNo(invoiceNo.trim()), 500);
    return () => clearTimeout(h);
  }, [invoiceNo]);

  // sync filters -> URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    if (invoiceStatus) params.set("invoiceStatus", invoiceStatus);
    if (debouncedInvoiceNo) params.set("invoiceNo", debouncedInvoiceNo);
    if (hasSettlement) params.set("hasSettlement", hasSettlement);
    router.push(`?${params.toString()}`);
  }, [
    page,
    rowsPerPage,
    fromDate,
    toDate,
    invoiceStatus,
    debouncedInvoiceNo,
    hasSettlement,
    router,
  ]);

  const handleFromDateChange = (value: Date | null) => {
    if (value) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      setFromDate(`${year}-${month}-${day}`);
    } else {
      setFromDate("");
    }
    setPage(1);
  };

  const handleToDateChange = (value: Date | null) => {
    if (value) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      setToDate(`${year}-${month}-${day}`);
    } else {
      setToDate("");
    }
    setPage(1);
  };

  const STATUS_OPTIONS: InvoiceStatusType[] = [
    "NEW",
    "ACTIVE",
    "PAID",
    "REJECTED",
  ];

  const statusLabel = (status?: string) => {
    if (!status) return t("all");
    return t(`statusLabels.${status}`);
  };

  // Helper for commission type translation
  const commissionTypeLabel = (type?: string) => {
    if (!type) return "N/A";
    if (type === "FIXED") return t("commissionType.FIXED");
    if (type === "PERCENTAGE") return t("commissionType.PERCENTAGE");
    return type;
  };

  // data query
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "invoicePaymentOrders",
      page,
      rowsPerPage,
      fromDate,
      toDate,
      invoiceStatus,
      debouncedInvoiceNo,
      hasSettlement,
    ],
    queryFn: async () => {
      if (debouncedInvoiceNo) {
        const res = await getInvoicePaymentOrderListByInvoiceNo({
          invoice_no: debouncedInvoiceNo,
        });
        const list = res?.data?.data ?? [];
        return {
          mode: "byInvoiceNo",
          data: Array.isArray(list) ? list : [list],
        };
      }

      let hasSettlementValue: boolean | undefined = undefined;
      let doesNotHaveSettlementValue: boolean | undefined = undefined;
      if (hasSettlement === "yes") hasSettlementValue = true;
      if (hasSettlement === "no") doesNotHaveSettlementValue = true;

      const res = await getInvoicePaymentOrderList({
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        invoice_status: "PAID",
        page,
        limit: rowsPerPage,
        is_collected: true,
        has_settlement: hasSettlementValue,
        does_not_have_settlement: doesNotHaveSettlementValue,
      });
      return {
        mode: "paginated",
        data: res?.data?.data,
      };
    },
    staleTime: 5000,
  });

  const mode = data?.mode as "byInvoiceNo" | "paginated" | undefined;

  const invoices =
    mode === "byInvoiceNo" ? data?.data ?? [] : data?.data?.data ?? [];

  const currentPage =
    mode === "byInvoiceNo" ? 1 : data?.data?.current_page ?? 1;

  const lastPage = mode === "byInvoiceNo" ? 1 : data?.data?.last_page ?? 1;

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllInvoices = async () => {
    if (debouncedInvoiceNo) {
      const res = await getInvoicePaymentOrderListByInvoiceNo({
        invoice_no: debouncedInvoiceNo,
      });
      const list = res?.data?.data ?? [];
      return Array.isArray(list) ? list : [list];
    }
    let hasSettlementValue: boolean | undefined = undefined;
    let doesNotHaveSettlementValue: boolean | undefined = undefined;
    if (hasSettlement === "yes") hasSettlementValue = true;
    if (hasSettlement === "no") doesNotHaveSettlementValue = true;

    const res = await getInvoicePaymentOrderList({
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      invoice_status: "PAID",
      page: 1,
      limit: 1000000,
      is_collected: true,
      all: true,
      has_settlement: hasSettlementValue,
      does_not_have_settlement: doesNotHaveSettlementValue,
    });
    // shape: { code, data: { data: Invoice[] } }
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((inv: any) => {
      const inst = inv.installments?.[0] || null;
      return {
        [t("id")]: inv.id,
        [t("invoiceNo")]: inv.invoice_no,
        [t("customer")]: inv.customer?.name || "N/A",
        [t("status")]: statusLabel(inv.invoice_status),
        [t("billIssuer")]:
          inv.bill_issuer?.name_ar ||
          inv.bill_issuer?.name_en ||
          inv.bill_issuer_id,
        [t("invoiceTotal")]: inv.invoice_total,
        [t("paidAt")]: formatDate(inv.paid_at, locale) || "N/A",
        [t("paymentMethod")]: inst?.payment_method?.name ?? "N/A",
        [t("settlement")]: inv.settlement_id
          ? inv.settlement?.reference || t("viewSettlement")
          : "N/A",
        [t("becomCommissionType")]: commissionTypeLabel(
          inst?.becom_commission_type
        ),
        [t("becomCommissionValue")]: inst?.becom_commission_value ?? "N/A",
        [t("createdAt")]: formatDate(inv.created_at, locale),
      };
    });

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllInvoices();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  const handleGetFullAmount = async () => {
    setLoadingFullAmount(true);
    try {
      const res = await getFullAmountWithCommissions();
      setFullAmountData(res?.data?.data || null);
      setOpenFullAmountDialog(true);
    } finally {
      setLoadingFullAmount(false);
    }
  };

  const handleClearFilters = () => {
    setFromDate("");
    setToDate("");
    setInvoiceStatus("");
    setInvoiceNo("");
    setDebouncedInvoiceNo("");
    setHasSettlement("");
    setPage(1);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h5" mb={2} gutterBottom>
          {t("title")}
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            onClick={handleClearFilters}
            variant="outlined"
            color="secondary"
          >
            {t("clearFilters")}
          </Button>
          <ExportButtons
            data={[]}
            fileName={t("title")}
            loadingExcel={loadingExcel}
            loadingPDF={loadingPDF}
            onExportExcel={async (defaultExport) => {
              const exportData = await handleExport("excel");
              defaultExport(exportData);
            }}
            onExportPDF={async (defaultExport) => {
              const exportData = await handleExport("pdf");
              defaultExport(exportData);
            }}
          />
          <Button
            variant="outlined"
            color="warning"
            onClick={handleGetFullAmount}
            disabled={loadingFullAmount}
          >
            {loadingFullAmount ? (
              <CircularProgress color="info" size={20} />
            ) : (
              t("getFullAmountWithCommissions")
            )}
          </Button>
          <PermissionGuard
            permission="invoice_payment_order_create"
            fallback={null}
          >
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() => router.push(`/${locale}/invoices/create`)}
            >
              {t("newInvoice")}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      {/* Dialog for full amount with commissions */}
      <Dialog
        open={openFullAmountDialog}
        onClose={() => setOpenFullAmountDialog(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{t("fullAmountWithCommissions")}</DialogTitle>
        <DialogContent dividers>
          {fullAmountData ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography>
                {t("totalAmount")}: {fullAmountData.total_amount}
              </Typography>
              <Typography>
                {t("becomAmount")}: {fullAmountData.becom_amount}
              </Typography>
              <Typography>
                {t("masaratAmount")}: {fullAmountData.masarat_amount}
              </Typography>
              <Typography>
                {t("billIssuerAmount")}: {fullAmountData.bill_issuer_amount}
              </Typography>
              <Typography>
                {t("invoicesCount")}: {fullAmountData.invoices_count}
              </Typography>
            </Box>
          ) : (
            <Typography color="text.secondary">{t("noData")}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenFullAmountDialog(false)}>
            {t("close")}
          </Button>
        </DialogActions>
      </Dialog>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("invoiceNo")}
            variant="outlined"
            fullWidth
            value={invoiceNo}
            onChange={(e) => {
              setInvoiceNo(e.target.value);
              if (e.target.value.trim()) {
                setPage(1);
              }
            }}
          />
        </Grid> */}
        {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("invoiceStatus")}
            variant="outlined"
            select
            fullWidth
            value={invoiceStatus}
            onChange={(e) =>
              setInvoiceStatus((e.target.value || "") as InvoiceStatusType | "")
            }
            disabled={!!invoiceNo}
          >
            <MenuItem value="">{t("all")}</MenuItem>
            {STATUS_OPTIONS.map((s) => (
              <MenuItem key={s} value={s}>
                {statusLabel(s)}
              </MenuItem>
            ))}
          </TextField>
        </Grid> */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={enGB}
          >
            <DatePicker
              label={t("fromDate")}
              value={fromDate ? new Date(fromDate) : null}
              onChange={handleFromDateChange}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  variant: "outlined",
                  fullWidth: true,
                  InputLabelProps: { shrink: true },
                },
              }}
              disabled={!!invoiceNo}
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={enGB}
          >
            <DatePicker
              label={t("toDate")}
              value={toDate ? new Date(toDate) : null}
              onChange={handleToDateChange}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  variant: "outlined",
                  fullWidth: true,
                  InputLabelProps: { shrink: true },
                },
              }}
              disabled={!!invoiceNo}
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("hasSettlement")}
            variant="outlined"
            select
            fullWidth
            value={hasSettlement}
            onChange={(e) => {
              setHasSettlement(e.target.value);
              setPage(1);
            }}
          >
            <MenuItem value="">{t("all")}</MenuItem>
            <MenuItem value="yes">{t("yes")}</MenuItem>
            <MenuItem value="no">{t("no")}</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Typography color="error">{t("loadError")}</Typography>
        </Box>
      ) : (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("id")}</TableCell>
                  <TableCell>{t("invoiceNo")}</TableCell>
                  <TableCell>{t("customer")}</TableCell>
                  <TableCell>{t("status")}</TableCell>
                  <TableCell>{t("billIssuer")}</TableCell>
                  <TableCell>{t("invoiceTotal")}</TableCell>
                  <TableCell>{t("paidAt")}</TableCell>
                  <TableCell>{t("paymentMethod")}</TableCell>
                  <TableCell>{t("settlement")}</TableCell>
                  <TableCell>{t("becomCommissionType")}</TableCell>
                  <TableCell>{t("becomCommissionValue")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center">
                      {t("noItems") || "No items found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((invoice: any) => (
                    <TableRow key={invoice.id}>
                      <TableCell>{invoice.id}</TableCell>
                      <TableCell>{invoice.invoice_no}</TableCell>
                      <TableCell>{invoice.customer?.name || "N/A"}</TableCell>
                      <TableCell>
                        {t(`statusLabels.${invoice.invoice_status}`)}
                      </TableCell>
                      <TableCell>
                        {invoice.bill_issuer
                          ? invoice.bill_issuer[`name_${locale}`]
                          : ""}
                      </TableCell>
                      <TableCell>{invoice.invoice_total}</TableCell>
                      <TableCell>
                        {invoice.paid_at
                          ? formatDate(invoice.paid_at, locale)
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        {invoice.installments?.length &&
                        invoice.installments[0].payment_method
                          ? invoice.installments[0].payment_method.name
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        {invoice.settlement_id ? (
                          <PermissionGuard
                            permissions={[
                              "settlement_access",
                              "settlement_show",
                            ]}
                            fallback={null}
                          >
                            <Button
                              size="small"
                              variant="text"
                              onClick={() =>
                                router.push(
                                  `/${locale}/reports/settlements/${invoice.settlement_id}`
                                )
                              }
                            >
                              {invoice.settlement?.reference ||
                                t("viewSettlement")}
                            </Button>
                          </PermissionGuard>
                        ) : (
                          "N/A"
                        )}
                      </TableCell>
                      <TableCell>
                        {invoice.installments?.length
                          ? commissionTypeLabel(
                              invoice.installments[0].becom_commission_type
                            )
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        {invoice.installments?.length
                          ? invoice.installments[0].becom_commission_value
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        {formatDate(invoice.created_at, locale)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Remove pagination when searching by invoice_no */}
          {mode !== "byInvoiceNo" && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
              <Pagination
                count={lastPage || 0}
                page={currentPage || 1}
                onChange={(_, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

export default Page;
