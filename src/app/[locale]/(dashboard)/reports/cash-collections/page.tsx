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
  Button,
  Toolbar,
  Pagination,
  IconButton,
  Menu,
  ListItemIcon,
  ListItemText,
  MenuItem as MuiMenuItem,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";
import { useTranslations } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";
import { useLocale } from "use-intl";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { MoreVert, FileDownload, PictureAsPdf, Add } from "@mui/icons-material";
import { PermissionGuard } from "@/components/PermissionGuard";
import {
  getCashCollections,
  getCashCollectionById,
  downloadCashCollection,
} from "@/lib/api";
import { formatDate } from "@/utils/helpers";

function Page() {
  const t = useTranslations("app.cashCollection");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // filters + pagination from URL
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("rowsPerPage") || 10)
  );
  const [fromDate, setFromDate] = useState<string>(
    searchParams.get("fromDate") || ""
  );
  const [toDate, setToDate] = useState<string>(
    searchParams.get("toDate") || ""
  );
  const [status, setStatus] = useState<string>(
    searchParams.get("status") || ""
  );

  // sync filters -> URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    if (status) params.set("status", status);
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, fromDate, toDate, status, router]);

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

  const STATUS_OPTIONS = [
    { value: "", label: t("all") },
    { value: "pending", label: t("pending") },
    { value: "completed", label: t("completed") },
    { value: "partially_completed", label: t("partiallyCompleted") },
  ];

  // data query
  const { data, isLoading, isError } = useQuery({
    queryKey: ["cashCollections", page, rowsPerPage, fromDate, toDate, status],
    queryFn: async () => {
      const res = await getCashCollections({
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        status: ["pending", "completed", "partially_completed"].includes(status)
          ? (status as "pending" | "completed" | "partially_completed")
          : undefined,
        page,
        limit: rowsPerPage,
      });
      return res?.data;
    },
    staleTime: 5000,
  });

  const collections = data?.data?.data ?? [];
  const currentPage = data?.data?.current_page ?? 1;
  const lastPage = data?.data?.last_page ?? 1;

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllCollections = async () => {
    const res = await getCashCollections({
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      status: ["pending", "completed", "partially_completed"].includes(status)
        ? (status as "pending" | "completed" | "partially_completed")
        : undefined,
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((col: any) => ({
      [t("id")]: col.id,
      [t("reference")]: col.reference,
      [t("user")]: col.user?.full_name || col.user?.name || "N/A",
      [t("collectedFromUser")]:
        col.collected_from_user?.full_name ||
        col.collected_from_user?.name ||
        "N/A",
      [t("totalAmount")]: col.total_amount,
      [t("collectedAmount")]: col.collected_amount,
      [t("becomAmount")]: col.becom_amount,
      [t("masaratAmount")]: col.masarat_amount,
      [t("status")]: t(col.status),
      [t("createdAt")]: formatDate(col.created_at, locale),
      [t("updatedAt")]: formatDate(col.updated_at, locale),
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllCollections();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  const handleClearFilters = () => {
    setFromDate("");
    setToDate("");
    setStatus("");
    setPage(1);
  };

  // Per-item menu
  const [anchorEls, setAnchorEls] = useState<{
    [id: number]: HTMLElement | null;
  }>({});
  const [loadingPdfId, setLoadingPdfId] = useState<number | null>(null);
  const [loadingExcelId, setLoadingExcelId] = useState<number | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: number) => {
    setAnchorEls((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleMenuClose = (id: number) => {
    setAnchorEls((prev) => ({ ...prev, [id]: null }));
  };

  // Per-item export (refactored to match Settlements page)
  const handleExportItemExcel = async (id: number) => {
    setLoadingExcelId(id);
    try {
      const res = await getCashCollectionById({ id: String(id) });
      handleMenuClose(id);
      const col = res?.data.data;
      if (!col) return;
      const exportData = [
        {
          [t("id")]: col.id,
          [t("reference")]: col.reference,
          [t("user")]: col.user?.full_name || col.user?.name || "N/A",
          [t("collectedFromUser")]:
            col.collected_from_user?.full_name ||
            col.collected_from_user?.name ||
            "N/A",
          [t("totalAmount")]: col.total_amount,
          [t("collectedAmount")]: col.collected_amount,
          [t("becomAmount")]: col.becom_amount,
          [t("masaratAmount")]: col.masarat_amount,
          [t("status")]: t(col.status),
          [t("createdAt")]: col.created_at,
          [t("updatedAt")]: col.updated_at,
        },
      ];
      // Export to CSV (with UTF-8 BOM)
      const csv =
        "\uFEFF" +
        Object.keys(exportData[0] || {}).join(",") +
        "\n" +
        exportData.map((row: any) => Object.values(row).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cash-collection-${col.reference}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setLoadingExcelId(null);
    }
  };

  const handleExportItemPDF = async (id: number) => {
    setLoadingPdfId(id);
    try {
      const res = await downloadCashCollection({ id: String(id) });
      handleMenuClose(id);
      const blob = res?.data;
      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `cash-collection-${id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      }
    } finally {
      setLoadingPdfId(null);
    }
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
          <PermissionGuard permission="cash_collection_create" fallback={null}>
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() =>
                router.push(`/${locale}/reports/cash-collections/create`)
              }
            >
              {t("newCashCollection")}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      <Grid container spacing={2} sx={{ mb: 2 }}>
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
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("status")}
            variant="outlined"
            select
            fullWidth
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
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
                  <TableCell>{t("reference")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("collectedFromUser")}</TableCell>
                  <TableCell>{t("totalAmount")}</TableCell>
                  <TableCell>{t("collectedAmount")}</TableCell>
                  <TableCell>{t("becomAmount")}</TableCell>
                  <TableCell>{t("masaratAmount")}</TableCell>
                  <TableCell>{t("status")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  <TableCell>{t("updatedAt")}</TableCell>
                  <TableCell>{t("details")}</TableCell>
                  <TableCell>{t("actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {collections.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={13} align="center">
                      {t("noItems") || "No items found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  collections.map((col: any) => (
                    <TableRow key={col.id}>
                      <TableCell>{col.id}</TableCell>
                      <TableCell>{col.reference}</TableCell>
                      <TableCell>
                        {col.user?.full_name || col.user?.name || "N/A"}
                      </TableCell>
                      <TableCell>
                        {col.collected_from_user?.full_name ||
                          col.collected_from_user?.name ||
                          "N/A"}
                      </TableCell>
                      <TableCell>{col.total_amount}</TableCell>
                      <TableCell>{col.collected_amount}</TableCell>
                      <TableCell>{col.becom_amount}</TableCell>
                      <TableCell>{col.masarat_amount}</TableCell>
                      <TableCell>{t(col.status)}</TableCell>
                      <TableCell>
                        {formatDate(col.created_at, locale)}
                      </TableCell>
                      <TableCell>
                        {formatDate(col.updated_at, locale)}
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permissions={[
                            "cash_collection_access",
                            "cash_collection_show",
                          ]}
                          fallback={null}
                        >
                          <Button
                            variant="text"
                            size="small"
                            onClick={() =>
                              router.push(
                                `/${locale}/reports/cash-collections/${col.id}`
                              )
                            }
                          >
                            {t("viewDetails")}
                          </Button>
                        </PermissionGuard>
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permissions={[
                            "cash_collection_access",
                            "cash_collection_show",
                          ]}
                          fallback={null}
                        >
                          <IconButton
                            onClick={(e) => handleMenuOpen(e, col.id)}
                          >
                            <MoreVert />
                          </IconButton>
                          <Menu
                            anchorEl={anchorEls[col.id]}
                            open={Boolean(anchorEls[col.id])}
                            onClose={() => handleMenuClose(col.id)}
                          >
                            <MuiMenuItem
                              onClick={() => handleExportItemExcel(col.id)}
                              disabled={loadingExcelId === col.id}
                            >
                              <ListItemIcon>
                                {loadingExcelId === col.id ? (
                                  <CircularProgress size={20} />
                                ) : (
                                  <FileDownload fontSize="small" />
                                )}
                              </ListItemIcon>
                              <ListItemText>
                                {loadingExcelId === col.id
                                  ? t("downloadingExcel")
                                  : t("exportExcel")}
                              </ListItemText>
                            </MuiMenuItem>
                            <MuiMenuItem
                              onClick={() => handleExportItemPDF(col.id)}
                              disabled={loadingPdfId === col.id}
                            >
                              <ListItemIcon>
                                {loadingPdfId === col.id ? (
                                  <CircularProgress size={20} />
                                ) : (
                                  <PictureAsPdf fontSize="small" />
                                )}
                              </ListItemIcon>
                              <ListItemText>
                                {loadingPdfId === col.id
                                  ? t("downloadingPdf")
                                  : t("exportPDF")}
                              </ListItemText>
                            </MuiMenuItem>
                          </Menu>
                        </PermissionGuard>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
            <Pagination
              count={lastPage || 0}
              page={currentPage || 1}
              onChange={(_, value) => setPage(value)}
              color="primary"
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default Page;
