"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Typography,
  Toolbar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Pagination,
  Menu,
  MenuItem,
  IconButton,
} from "@mui/material";
import { MoreVert, Add } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";
import { useLocale } from "use-intl";
import {
  getSettlements,
  getSettlementById,
  downloadSettlementPdf,
} from "@/lib/api";
import { formatDate } from "@/utils/helpers";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.settlements");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Pagination state from URL
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("rowsPerPage") || 10)
  );

  // Sync pagination to URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, router]);

  // Fetch settlements
  const { data, isLoading, isError } = useQuery({
    queryKey: ["settlements", page, rowsPerPage],
    queryFn: async () => {
      const res = await getSettlements({ page, limit: rowsPerPage });
      return res?.data?.data;
    },
    staleTime: 5000,
  });

  const settlements = data?.data ?? [];
  const currentPage = data?.current_page ?? 1;
  const lastPage = data?.last_page ?? 1;

  // Export menu state
  const [anchorEls, setAnchorEls] = useState<{
    [id: number]: HTMLElement | null;
  }>({});
  const [loadingPdfId, setLoadingPdfId] = useState<string | null>(null);
  const [loadingExcelId, setLoadingExcelId] = useState<string | null>(null);

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  // Handle menu open/close
  const handleMenuOpen = (id: number, event: React.MouseEvent<HTMLElement>) => {
    setAnchorEls((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleMenuClose = (id: number) => {
    setAnchorEls((prev) => ({ ...prev, [id]: null }));
  };

  // Download PDF
  const handleDownloadPdf = async (settlementId: number) => {
    setLoadingPdfId(String(settlementId));
    try {
      const res = await downloadSettlementPdf({
        settlementId: String(settlementId),
      });
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `settlement_${settlementId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setLoadingPdfId(null);
    }
  };

  // Download Excel
  const handleDownloadExcel = async (settlementId: number) => {
    setLoadingExcelId(String(settlementId));
    try {
      const res = await getSettlementById({
        settlementId: String(settlementId),
      });
      const data = res?.data?.data;
      if (!data) return;

      // Prepare Excel data
      const rows = (data.invoice_payment_orders || []).map((inv: any) => {
        const inst = inv.installments?.[0] || null;
        return {
          [t("id")]: inv.id,
          [t("invoiceNo")]: inv.invoice_no,
          [t("status")]: t("paid"),
          [t("invoiceTotal")]: inv.invoice_total,
          [t("isPrepaid")]: inv.is_prepaid ? t("yes") : t("no"),
          [t("paymentMethod")]: inst?.payment_method?.name ?? "-",
          [t("commissionType")]: inst?.commission_type
            ? t(`commission_Type.${inst.commission_type}`)
            : "-",
          [t("commissionValue")]: inst?.commission_value ?? "-",
          [t("becomCommissionType")]: inst?.becom_commission_type
            ? t(`commission_Type.${inst.becom_commission_type}`)
            : "-",
          [t("becomCommissionValue")]: inst?.becom_commission_value ?? "-",
          [t("bankCommissionType")]: inst?.masarat_commission_type
            ? t(`commission_Type.${inst.masarat_commission_type}`)
            : "-",
          [t("bankCommissionValue")]: inst?.masarat_commission_value ?? "-",
          [t("user")]: inv.user?.full_name || inv.user?.name || inv.user_id,
          [t("createdAt")]: inv.created_at,
        };
      });

      // Export to Excel (use a simple CSV for demo)
      // Add UTF-8 BOM for correct Arabic display in Excel
      const csv =
        "\uFEFF" + // UTF-8 BOM
        Object.keys(rows[0] || {}).join(",") +
        "\n" +
        rows.map((row: any) => Object.values(row).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `settlement_${settlementId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setLoadingExcelId(null);
    }
  };

  // Fetch all settlements for export
  const fetchAllSettlements = async () => {
    // Fetch all settlements (large limit for export)
    const res = await getSettlements({ page: 1, limit: 1000000, all: true });
    return res?.data?.data?.data ?? [];
  };

  // Prepare export data
  const getExportData = (items: any[]) =>
    items.map((settlement: any) => ({
      [t("id")]: settlement.id,
      [t("reference")]: settlement.reference,
      [t("billIssuer")]:
        settlement.bill_issuer?.name_ar ||
        settlement.bill_issuer?.name_en ||
        settlement.bill_issuer_id,
      [t("totalAmount")]: settlement.total_amount,
      [t("becomAmount")]: settlement.becom_amount,
      [t("masaratAmount")]: settlement.masarat_amount,
      [t("createdAt")]: formatDate(settlement.created_at, locale),
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllSettlements();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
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
          <PermissionGuard permission="settlement_create" fallback={null}>
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() =>
                router.push(`/${locale}/reports/settlements/create`)
              }
            >
              {t("newSettlement")}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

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
                  <TableCell>{t("billIssuer")}</TableCell>
                  <TableCell>{t("totalAmount")}</TableCell>
                  <TableCell>{t("becomAmount")}</TableCell>
                  <TableCell>{t("masaratAmount")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  <TableCell>{t("actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {settlements.map((settlement: any) => (
                  <TableRow key={settlement.id}>
                    <TableCell>{settlement.id}</TableCell>
                    <TableCell>{settlement.reference}</TableCell>
                    <TableCell>
                      {settlement.bill_issuer?.name_ar ||
                        settlement.bill_issuer?.name_en ||
                        settlement.bill_issuer_id}
                    </TableCell>
                    <TableCell>{settlement.total_amount}</TableCell>
                    <TableCell>{settlement.becom_amount}</TableCell>
                    <TableCell>{settlement.masarat_amount}</TableCell>
                    <TableCell>
                      {formatDate(settlement.created_at, locale)}
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={["settlement_access", "settlement_show"]}
                        fallback={null}
                      >
                        <IconButton
                          onClick={(e) => handleMenuOpen(settlement.id, e)}
                          size="small"
                        >
                          <MoreVert />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEls[settlement.id]}
                          open={Boolean(anchorEls[settlement.id])}
                          onClose={() => handleMenuClose(settlement.id)}
                        >
                          <MenuItem
                            onClick={async () => {
                              handleMenuClose(settlement.id);
                              await handleDownloadPdf(settlement.id);
                            }}
                            disabled={loadingPdfId === String(settlement.id)}
                          >
                            {loadingPdfId === String(settlement.id)
                              ? t("downloadingPdf")
                              : t("downloadPdf")}
                          </MenuItem>
                          <MenuItem
                            onClick={async () => {
                              handleMenuClose(settlement.id);
                              await handleDownloadExcel(settlement.id);
                            }}
                            disabled={loadingExcelId === String(settlement.id)}
                          >
                            {loadingExcelId === String(settlement.id)
                              ? t("downloadingExcel")
                              : t("downloadExcel")}
                          </MenuItem>
                        </Menu>
                      </PermissionGuard>
                    </TableCell>
                  </TableRow>
                ))}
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
