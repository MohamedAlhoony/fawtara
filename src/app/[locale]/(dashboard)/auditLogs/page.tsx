"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  TextField,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { getAuditLogs } from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.auditLogs");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // pagination state synced with URL
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage, setRowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 15)
  );

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, router]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["auditLogs", page, rowsPerPage],
    queryFn: () =>
      getAuditLogs({
        page,
        limit: rowsPerPage,
      }),
    staleTime: 5000,
  });

  const logs = data?.data?.data?.data ?? [];
  const currentPage = data?.data?.data?.current_page ?? page;
  const lastPage = data?.data?.data?.last_page ?? 0;

  // Export state
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllLogs = async () => {
    const res = await getAuditLogs({
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((log: any) => ({
      [t("id")]: log.id,
      [t("description")]: log.description,
      [t("subjectId")]: log.subject_id,
      [t("subjectType")]: log.subject_type,
      [t("user")]: log.user?.full_name || log.user?.name || log.user_id || "-",
      [t("host")]: log.host,
      [t("createdAt")]: log.created_at,
      [t("updatedAt")]: log.updated_at,
      // [t("properties")]: JSON.stringify(log.properties),
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllLogs();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  // Dialog state for properties
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogProperties, setDialogProperties] = useState<any>(null);

  const handleOpenDialog = (properties: any) => {
    setDialogProperties(properties);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setDialogProperties(null);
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
        </Box>
      </Toolbar>

      {/* rowsPerPage selector */}
      {/* <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mb: 1,
        }}
      >
        <TextField
          select
          size="small"
          label={t("rowsPerPage")}
          value={rowsPerPage}
          onChange={(e) => {
            const value = Number(e.target.value) || 15;
            setRowsPerPage(value);
            setPage(1);
          }}
          sx={{ width: 160 }}
        >
          {[15, 25, 50, 100].map((opt) => (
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
                  <TableCell>{t("description")}</TableCell>
                  <TableCell>{t("subjectId")}</TableCell>
                  <TableCell>{t("subjectType")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("host")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  <TableCell>{t("updatedAt")}</TableCell>
                  <TableCell>{t("properties")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs?.map((log: any) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.id}</TableCell>
                    <TableCell>{log.description}</TableCell>
                    <TableCell>{log.subject_id}</TableCell>
                    <TableCell>{log.subject_type}</TableCell>
                    <TableCell>
                      {log.user?.full_name ||
                        log.user?.name ||
                        log.user_id ||
                        "-"}
                    </TableCell>
                    <TableCell>{log.host}</TableCell>
                    <TableCell>{log.created_at}</TableCell>
                    <TableCell>{log.updated_at}</TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={["audit_log_access", "audit_log_show"]}
                        fallback={null}
                      >
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => handleOpenDialog(log.properties)}
                        >
                          {t("viewProperties", { default: "View" })}
                        </Button>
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

          {/* Properties Dialog */}
          <Dialog
            style={{ direction: "ltr" }}
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle>{t("properties")}</DialogTitle>
            <DialogContent>
              <TextField
                value={
                  dialogProperties
                    ? JSON.stringify(dialogProperties, null, 2)
                    : ""
                }
                multiline
                minRows={6}
                maxRows={20}
                fullWidth
                variant="outlined"
                InputProps={{
                  readOnly: true,
                  sx: { fontSize: "13px" },
                }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>
                {t("close", { default: "Close" })}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Box>
  );
}

export default Page;
