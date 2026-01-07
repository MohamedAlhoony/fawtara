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
  Pagination,
  Toolbar,
  Button,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useSearchParams, useRouter } from "next/navigation";
import {
  getGecolTokenInfos,
  gecolFindByMeterNumber,
  getAllPackages,
} from "@/lib/api";
import { formatDate } from "@/utils/helpers";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import Link from "next/link";
import { PermissionGuard } from "@/components/PermissionGuard";

type GecolStatus = "completed" | "failed" | "rejected";

function Page() {
  const t = useTranslations("app.meterRecords");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // pagination & filters from URL
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage, setRowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 10)
  );
  const [fromDate, setFromDate] = useState<string>(
    searchParams.get("fromDate") || ""
  );
  const [toDate, setToDate] = useState<string>(
    searchParams.get("toDate") || ""
  );
  const [status, setStatus] = useState<GecolStatus | "">(
    (searchParams.get("status") as GecolStatus) || ""
  );
  const [packageName, setPackageName] = useState<string>(
    searchParams.get("package_name") || ""
  );

  // meter number filter (from URL if present)
  const [meterNumber, setMeterNumber] = useState<string>(
    searchParams.get("meter_number") || ""
  );
  const [debouncedMeterNumber, setDebouncedMeterNumber] =
    useState<string>(meterNumber);

  // export loading states
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  // fetch all packages for dropdown
  const {
    data: packagesResponse,
    isLoading: loadingPackages,
    isError: packagesError,
  } = useQuery({
    queryKey: ["gecolPackages"],
    queryFn: getAllPackages,
    staleTime: 5 * 60 * 1000,
  });
  // response shape: data.data.response[]
  const packageOptions: any[] =
    packagesResponse?.data?.data?.response &&
    Array.isArray(packagesResponse.data.data.response)
      ? packagesResponse.data.data.response
      : [];

  // debounce meter number
  useEffect(() => {
    const h = setTimeout(
      () => setDebouncedMeterNumber(meterNumber.trim()),
      500
    );
    return () => clearTimeout(h);
  }, [meterNumber]);

  // sync URL with state (meterNumber has priority)
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedMeterNumber) {
      params.set("meter_number", debouncedMeterNumber);
      router.push(`?${params.toString()}`);
      return;
    }
    params.set("page", page.toString());
    params.set("rowsPerPage", rowsPerPage.toString());
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    if (status) params.set("status", status);
    if (packageName) params.set("package_name", packageName);
    router.push(`?${params.toString()}`);
  }, [
    page,
    rowsPerPage,
    fromDate,
    toDate,
    status,
    packageName,
    debouncedMeterNumber,
    router,
  ]);

  const handleFromDateChange = (value: Date | null) => {
    if (value) {
      const y = value.getFullYear();
      const m = String(value.getMonth() + 1).padStart(2, "0");
      const d = String(value.getDate()).padStart(2, "0");
      setFromDate(`${y}-${m}-${d}`);
    } else {
      setFromDate("");
    }
    setPage(1);
  };

  const handleToDateChange = (value: Date | null) => {
    if (value) {
      const y = value.getFullYear();
      const m = String(value.getMonth() + 1).padStart(2, "0");
      const d = String(value.getDate()).padStart(2, "0");
      setToDate(`${y}-${m}-${d}`);
    } else {
      setToDate("");
    }
    setPage(1);
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "gecolTokenInfos",
      page,
      rowsPerPage,
      fromDate,
      toDate,
      status,
      packageName,
      debouncedMeterNumber,
    ],
    queryFn: () => {
      if (debouncedMeterNumber) {
        return gecolFindByMeterNumber({ meterNumber: debouncedMeterNumber });
      }
      return getGecolTokenInfos({
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        status: (status as GecolStatus) || undefined,
        package_name: packageName || undefined,
        page,
        limit: rowsPerPage,
      });
    },
    staleTime: 5000,
  });

  // when meter filter is used, shape is same but we ignore pagination controls
  const paged = data?.data?.data;
  const rows = paged?.data ?? [];
  const currentPage = debouncedMeterNumber ? 1 : paged?.current_page ?? 1;
  const lastPage = debouncedMeterNumber ? 1 : paged?.last_page ?? 1;

  // helper to translate status values
  const statusLabel = (s?: string) => {
    if (!s) return "-";
    // expects keys: app.meterRecords.status.completed / failed / rejected
    return t(`status.${s}`);
  };

  // build export data (if meter filter is used, just use that endpoint)
  const fetchAllTokenInfos = async () => {
    if (debouncedMeterNumber) {
      const res = await gecolFindByMeterNumber({
        meterNumber: debouncedMeterNumber,
      });
      return res?.data?.data?.data ?? [];
    }
    const res = await getGecolTokenInfos({
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      status: (status as GecolStatus) || undefined,
      package_name: packageName || undefined,
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((row: any) => ({
      [t("id")]: row.id,
      [t("code")]: row.code,
      [t("meterNumber")]: row.meter_number,
      [t("user")]: row.user?.full_name || row.user?.name || row.user_id,
      [t("package")]: row.package_name,
      [t("phoneNumber")]: row.phone_number,
      [t("amount")]: row.amount,
      [t("statusLabel")]: statusLabel(row.status),
      [t("paymentMethod")]: row.payment_method?.name || "-",
      [t("invoiceId")]:
        row.invoice_payment_order?.invoice_no || row.invoice_payment_order_id,
      [t("createdAt")]: row.created_at,
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllTokenInfos();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  const STATUS_OPTIONS: { value: GecolStatus; key: string }[] = [
    { value: "completed", key: "completed" },
    { value: "failed", key: "failed" },
    { value: "rejected", key: "rejected" },
  ];

  const handleClearFilters = () => {
    setFromDate("");
    setToDate("");
    setStatus("");
    setPackageName("");
    setMeterNumber("");
    setPage(1);
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("rowsPerPage", rowsPerPage.toString());
    router.push(`?${params.toString()}`);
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
            variant="outlined"
            color="secondary"
            onClick={handleClearFilters}
          >
            {t("clearFilters") || "Clear Filters"}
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
        </Box>
      </Toolbar>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {/* meter number filter; when used, we ignore other filters */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("meterNumber")}
            variant="outlined"
            fullWidth
            value={meterNumber}
            onChange={(e) => {
              const v = e.target.value;
              setMeterNumber(v);
              if (v.trim()) {
                // clear other filters when meter is set
                setFromDate("");
                setToDate("");
                setStatus("");
                setPackageName("");
                setPage(1);
              }
            }}
          />
        </Grid>

        {/* existing filters; disabled when meterNumber is active */}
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
              disabled={!!meterNumber}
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
              disabled={!!meterNumber}
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("statusLabel")}
            variant="outlined"
            select
            fullWidth
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as GecolStatus | "");
              setPage(1);
            }}
            disabled={!!meterNumber}
          >
            <MenuItem value="">{t("all")}</MenuItem>
            {STATUS_OPTIONS.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {t(`status.${s.key}`)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("package")}
            variant="outlined"
            fullWidth
            select
            value={packageName}
            onChange={(e) => {
              setPackageName(e.target.value);
              setPage(1);
            }}
            disabled={!!meterNumber || loadingPackages || packagesError}
          >
            <MenuItem value="">{t("all")}</MenuItem>
            {packageOptions.map((pkg) => (
              <MenuItem key={pkg.packageName} value={pkg.packageName}>
                {pkg.packageName.slice(4, pkg.packageName.length)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      {/* rowsPerPage selector (meaningful only when not filtering by meter) */}
      {/* uncomment and keep logic if/when you re-enable it:
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
        <TextField
          select
          size="small"
          label={t("rowsPerPage") || "Rows per page"}
          value={rowsPerPage}
          onChange={(e) => {
            const value = Number(e.target.value) || 10;
            setRowsPerPage(value);
            setPage(1);
          }}
          sx={{ width: 160 }}
          disabled={!!meterNumber}
        >
          {[10, 25, 50, 100].map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      */}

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
                  <TableCell>{t("code")}</TableCell>
                  <TableCell>{t("meterNumber")}</TableCell>
                  <TableCell> {t("sts1Token")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("package")}</TableCell>
                  <TableCell>{t("amount")}</TableCell>
                  <TableCell>{t("phoneNumber")}</TableCell>
                  <TableCell>{t("statusLabel")}</TableCell>
                  <TableCell>{t("paymentMethod")}</TableCell>
                  <TableCell>{t("invoiceId")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  <TableCell>{t("details") || "View details"}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row: any) => {
                  const invoiceId = row.invoice_payment_order?.id;
                  const invoiceNo = row.invoice_payment_order?.invoice_no;
                  const invoiceLabel = invoiceNo || invoiceId || "-";

                  return (
                    <TableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.code}</TableCell>
                      <TableCell>{row.meter_number}</TableCell>
                      <TableCell>
                        {row.metadata?.CreditVendTx?.STS1Token ?? "-"}
                      </TableCell>
                      <TableCell>
                        {row.user?.full_name || row.user?.name || row.user_id}
                      </TableCell>
                      <TableCell>
                        {row.package_name
                          ? row.package_name.slice(4, row.package_name.length)
                          : "-"}
                      </TableCell>
                      <TableCell>{row.amount}</TableCell>
                      <TableCell>{row.phone_number}</TableCell>
                      <TableCell>{statusLabel(row.status)}</TableCell>
                      <TableCell>{row.payment_method?.name || "-"}</TableCell>
                      <TableCell>
                        {invoiceId ? (
                          <PermissionGuard
                            permission="gecol_invoices_access"
                            fallback={invoiceLabel}
                          >
                            <Link
                              href={`/${locale}/gecol/invoices/${invoiceId}`}
                            >
                              {invoiceLabel}
                            </Link>
                          </PermissionGuard>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        {formatDate(row.created_at, locale) ?? "-"}
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permissions={[
                            "gecol_token_info_access",
                            "gecol_token_info_show",
                          ]}
                          fallback={null}
                        >
                          <Link href={`/${locale}/gecol/tokenInfos/${row.id}`}>
                            <Button size="small" variant="text">
                              {t("viewDetails") || "View details"}
                            </Button>
                          </Link>
                        </PermissionGuard>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {!debouncedMeterNumber && (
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
