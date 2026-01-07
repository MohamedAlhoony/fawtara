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
} from "@/lib/api";
import { Add } from "@mui/icons-material";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.invoices");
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
  const [debouncedInvoiceNo, setDebouncedInvoiceNo] = useState(invoiceNo);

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
    router.push(`?${params.toString()}`);
  }, [
    page,
    rowsPerPage,
    fromDate,
    toDate,
    invoiceStatus,
    debouncedInvoiceNo,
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
    ],
    queryFn: async () => {
      if (debouncedInvoiceNo) {
        const res = await getInvoicePaymentOrderListByInvoiceNo({
          invoice_no: debouncedInvoiceNo,
        });
        // shape: { code, data: Invoice[] }
        const list = res?.data?.data ?? [];
        return {
          mode: "byInvoiceNo",
          data: Array.isArray(list) ? list : [list],
        };
      }

      const res = await getInvoicePaymentOrderList({
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        invoice_status: invoiceStatus || undefined,
        page,
        limit: rowsPerPage,
      });
      // shape: { code, data: { current_page, last_page, data: Invoice[] } }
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
    const res = await getInvoicePaymentOrderList({
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      invoice_status: invoiceStatus || undefined,
      page: 1,
      limit: 1000000,
      all: true,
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
        [t("status")]: statusLabel(inv.invoice_status),
        [t("billIssuer")]:
          inv.bill_issuer?.name_ar ||
          inv.bill_issuer?.name_en ||
          inv.bill_issuer_id,
        [t("invoiceTotal")]: inv.invoice_total,
        [t("isPrepaid")]: inv.is_prepaid ? t("yes") : t("no"),
        [t("paymentMethod")]: inst?.payment_method?.name ?? "-",
        [t("commissionType")]: inst?.commission_type ?? "-",
        [t("commissionValue")]: inst?.commission_value ?? "-",
        [t("becomCommissionType")]: inst?.becom_commission_type ?? "-",
        [t("becomCommissionValue")]: inst?.becom_commission_value ?? "-",
        [t("bankCommissionType")]: inst?.masarat_commission_type ?? "-",
        [t("bankCommissionValue")]: inst?.masarat_commission_value ?? "-",
        [t("user")]: inv.user?.full_name || inv.user?.name || inv.user_id,
        [t("createdAt")]: inv.created_at,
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

  const handleClearFilters = () => {
    setFromDate("");
    setToDate("");
    setInvoiceStatus("");
    setInvoiceNo("");
    setDebouncedInvoiceNo("");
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

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        </Grid>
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
      </Grid>

      {/* <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
        <TextField
          select
          size="small"
          label={t("rowsPerPage")}
          value={rowsPerPage}
          onChange={(e) => {
            const value = Number(e.target.value) || 10;
            setRowsPerPage(value);
            setPage(1);
          }}
          sx={{ width: 160 }}
        >
          {[10, 25, 50, 100].map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
      </Box> */}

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
                  <TableCell>{t("status")}</TableCell>
                  <TableCell>{t("billIssuer")}</TableCell>
                  <TableCell>{t("invoiceTotal")}</TableCell>
                  <TableCell>{t("isPrepaid")}</TableCell>
                  <TableCell>{t("paymentMethod")}</TableCell>
                  <TableCell>{t("commissionType")}</TableCell>
                  <TableCell>{t("commissionValue")}</TableCell>
                  <TableCell>{t("becomCommissionType")}</TableCell>
                  <TableCell>{t("becomCommissionValue")}</TableCell>
                  <TableCell>{t("bankCommissionType")}</TableCell>
                  <TableCell>{t("bankCommissionValue")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  <TableCell>{t("details")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((inv: any) => {
                  const installment = inv.installments?.[0] || null;
                  const paymentMethod = installment?.payment_method;
                  const bankCommissionType =
                    installment?.masarat_commission_type ?? null;
                  const bankCommissionValue =
                    installment?.masarat_commission_value ?? null;

                  return (
                    <TableRow key={inv.id}>
                      <TableCell>{inv.id}</TableCell>
                      <TableCell>{inv.invoice_no}</TableCell>
                      <TableCell>
                        <Chip
                          label={statusLabel(inv.invoice_status)}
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
                        {inv.bill_issuer?.name_ar ||
                          inv.bill_issuer?.name_en ||
                          inv.bill_issuer_id}
                      </TableCell>
                      <TableCell>{inv.invoice_total}</TableCell>
                      <TableCell>
                        {inv.is_prepaid ? t("yes") : t("no")}
                      </TableCell>
                      <TableCell>{paymentMethod?.name || "-"}</TableCell>
                      <TableCell>
                        {installment?.commission_type === "FIXED"
                          ? t(`commission_Type.FIXED`)
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>
                        {installment?.commission_value ?? "-"}
                      </TableCell>
                      <TableCell>
                        {installment?.becom_commission_type === "FIXED"
                          ? t(`commission_Type.FIXED`)
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>
                        {installment?.becom_commission_value ?? "-"}
                      </TableCell>
                      <TableCell>
                        {bankCommissionType === "FIXED"
                          ? t(`commission_Type.FIXED`)
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>{bankCommissionValue ?? "-"}</TableCell>
                      <TableCell>
                        {inv.user?.full_name || inv.user?.name || inv.user_id}
                      </TableCell>
                      <TableCell>
                        {formatDate(inv.created_at, locale) ?? "-"}
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permissions={[
                            "invoice_payment_orders_not_gecol_access",
                            "invoice_payment_order_show",
                          ]}
                          fallback={null}
                        >
                          <Button
                            size="small"
                            variant="text"
                            onClick={() =>
                              router.push(`/${locale}/invoices/${inv.id}`)
                            }
                          >
                            {t("viewDetails")}
                          </Button>
                        </PermissionGuard>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
