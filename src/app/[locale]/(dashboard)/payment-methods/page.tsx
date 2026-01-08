"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Toolbar,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  Button,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
} from "@mui/material";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getPaymentMethods,
  enablePaymentMethod,
  disablePaymentMethod,
} from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.paymentMethods");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // pagination state synced with URL (same pattern as customers page)
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage, setRowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 10)
  );

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, router]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["paymentMethods", page, rowsPerPage],
    queryFn: () =>
      getPaymentMethods({
        limit: rowsPerPage,
        page,
      }),
    staleTime: 5000,
  });

  const paymentMethods = data?.data?.data?.data ?? [];
  const currentPage = data?.data?.data?.current_page ?? page;
  const lastPage = data?.data?.data?.last_page ?? 0;

  // Export state
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllPaymentMethods = async () => {
    // fetch all in a single request using a very large limit
    const res = await getPaymentMethods({
      limit: 1000000,
      page: 1,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((m: any) => ({
      [t("id")]: m.id,
      [t("name")]: m.name,
      [t("provider")]: m.provider,
      [t("identifier")]: m.identifier,
      [t("user")]: m.user?.full_name || m.user?.name || m.user_id || "-",
      [t("createdAt")]: m.created_at,
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllPaymentMethods();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  // enable/disable confirmation (same pattern as users page)
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingMethod, setPendingMethod] = useState<{
    id: number | null;
    enabled: boolean;
  }>({ id: null, enabled: true });
  const [statusLoading, setStatusLoading] = useState(false);

  const openConfirm = (id: number, nextEnabled: boolean) => {
    setPendingMethod({ id, enabled: nextEnabled });
    setConfirmOpen(true);
  };

  const handleConfirmClose = () => {
    setConfirmOpen(false);
    setPendingMethod({ id: null, enabled: true });
  };

  const handleConfirmProceed = async () => {
    if (!pendingMethod.id) return;
    setStatusLoading(true);
    try {
      if (pendingMethod.enabled) {
        await enablePaymentMethod({
          paymentMethodId: String(pendingMethod.id),
        });
      } else {
        await disablePaymentMethod({
          paymentMethodId: String(pendingMethod.id),
        });
      }
      await queryClient.invalidateQueries({
        queryKey: ["paymentMethods"],
      });
    } finally {
      setStatusLoading(false);
      handleConfirmClose();
    }
  };

  return (
    <PermissionGuard permission="payment_method_access">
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
            <PermissionGuard permission="payment_method_create" fallback={null}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => router.push(`/${locale}/payment-methods/create`)}
              >
                {t("createPaymentMethod")}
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
            {/* new dynamic limit field */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                mb: 1,
              }}
            >
              <TextField
                type="number"
                size="small"
                label={t("rowsPerPage")}
                value={rowsPerPage}
                onChange={(e) => {
                  const value = Number(e.target.value) || 10;
                  setRowsPerPage(value);
                  setPage(1);
                }}
                sx={{ width: 160 }}
                inputProps={{ min: 1 }}
              />
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("id")}</TableCell>
                    <TableCell>{t("name")}</TableCell>
                    <TableCell>{t("provider")}</TableCell>
                    <TableCell>{t("identifier")}</TableCell>
                    <TableCell>{t("user")}</TableCell>
                    <TableCell>{t("createdAt")}</TableCell>
                    <TableCell>{t("status")}</TableCell>
                    <TableCell>{t("details")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paymentMethods.map((m: any) => (
                    <TableRow key={m.id}>
                      <TableCell>{m.id}</TableCell>
                      <TableCell>{m.name}</TableCell>
                      <TableCell>{m.provider}</TableCell>
                      <TableCell>{m.identifier}</TableCell>
                      <TableCell>
                        {m.user?.full_name || m.user?.name || m.user_id || "-"}
                      </TableCell>
                      <TableCell>{m.created_at ?? "-"}</TableCell>
                      <TableCell>
                        <Switch
                          color="primary"
                          checked={!m.deleted_at}
                          onChange={() =>
                            openConfirm(m.id, Boolean(m.deleted_at))
                          }
                          disabled={statusLoading}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() =>
                            router.push(`/${locale}/payment-methods/${m.id}`)
                          }
                        >
                          {t("viewDetails") || t("details")}
                        </Button>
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

        <Dialog open={confirmOpen} onClose={handleConfirmClose}>
          <DialogTitle>{t("statusConfirmTitle")}</DialogTitle>
          <DialogContent>
            <DialogContentText>
              {pendingMethod.enabled
                ? t("statusConfirmEnable")
                : t("statusConfirmDisable")}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleConfirmClose} disabled={statusLoading}>
              {t("cancel")}
            </Button>
            <Button
              onClick={handleConfirmProceed}
              color="primary"
              variant="text"
              disabled={statusLoading}
              loading={statusLoading}
            >
              {t("proceed")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </PermissionGuard>
  );
}

export default Page;
