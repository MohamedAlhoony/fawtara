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
  IconButton,
  Menu,
  Button,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { getCustomers } from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.customers");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // pagination state synced with URL
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage, setRowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 10)
  );

  // update URL when pagination changes
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, router]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["customers", page, rowsPerPage],
    queryFn: () =>
      getCustomers({
        page,
        limit: rowsPerPage,
      }),
    staleTime: 5000,
  });

  const customers = data?.data?.data?.data ?? [];
  const currentPage = data?.data?.data?.current_page ?? page;
  const lastPage = data?.data?.data?.last_page ?? 0;

  // options menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null
  );
  const openMenu = Boolean(anchorEl);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    customerId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedCustomerId(customerId);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedCustomerId(null);
  };

  const handleEdit = () => {
    if (!selectedCustomerId) return;
    // adjust route as needed
    router.push(`/${locale}/customers/${selectedCustomerId}/update`);
    handleCloseMenu();
  };

  const handleCreateSubCustomer = () => {
    if (!selectedCustomerId) return;
    // adjust route as needed
    router.push(
      `/${locale}/customers/${selectedCustomerId}/sub-customers/create`
    );
    handleCloseMenu();
  };

  const handleViewSubCustomers = () => {
    if (!selectedCustomerId) return;
    // adjust route as needed
    router.push(`/${locale}/customers/${selectedCustomerId}/sub-customers`);
    handleCloseMenu();
  };

  // Export state
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllCustomers = async () => {
    // fetch all pages with a big limit, similar to invoices export
    const res = await getCustomers({
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((c: any) => ({
      [t("id")]: c.id,
      [t("name")]: c.name,
      [t("bankAccount")]: c.bank_account ?? "-",
      [t("phone")]: c.phone ?? "-",
      [t("whatsapp")]: c.whatsapp_no ?? "-",
      [t("email")]: c.email ?? "-",
      [t("profileNumber")]: c.profile_number ?? "-",
      [t("nationalNumber")]: c.national_number ?? "-",
      [t("passportNumber")]: c.passport_number ?? "-",
      [t("user")]: c.user?.full_name || c.user?.name || c.user_id || "-",
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllCustomers();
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
          <PermissionGuard permission="customer_create" fallback={null}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<PersonAddIcon />}
              onClick={() => router.push(`/${locale}/customers/create`)}
            >
              {t("createCustomer", { default: "Create Customer" })}
            </Button>
          </PermissionGuard>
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
                  <TableCell>{t("name")}</TableCell>
                  <TableCell>{t("bankAccount")}</TableCell>
                  <TableCell>{t("phone")}</TableCell>
                  <TableCell>{t("whatsapp")}</TableCell>
                  <TableCell>{t("email")}</TableCell>
                  <TableCell>{t("profileNumber")}</TableCell>
                  <TableCell>{t("nationalNumber")}</TableCell>
                  <TableCell>{t("passportNumber")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("details")}</TableCell>
                  <TableCell>{t("options")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers?.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.id}</TableCell>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.bank_account ?? "-"}</TableCell>
                    <TableCell>{c.phone ?? "-"}</TableCell>
                    <TableCell>{c.whatsapp_no ?? "-"}</TableCell>
                    <TableCell>{c.email ?? "-"}</TableCell>
                    <TableCell>{c.profile_number ?? "-"}</TableCell>
                    <TableCell>{c.national_number ?? "-"}</TableCell>
                    <TableCell>{c.passport_number ?? "-"}</TableCell>
                    <TableCell>
                      {c.user?.full_name || c.user?.name || c.user_id || "-"}
                    </TableCell>

                    <TableCell>
                      <PermissionGuard
                        permissions={["customer_access", "customer_show"]}
                        fallback={null}
                      >
                        <Button
                          size="small"
                          variant="text"
                          onClick={() =>
                            router.push(`/${locale}/customers/${c.id}`)
                          }
                        >
                          {t("viewDetails") || t("details")}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={[
                          "customer_edit",
                          "sub_customer_create",
                          "sub_customer_access",
                          "sub_customer_show",
                        ]}
                        fallback={null}
                      >
                        <IconButton
                          aria-label="options"
                          onClick={(e) => handleOpenMenu(e, c.id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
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

          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleCloseMenu}>
            <PermissionGuard permission="customer_edit" fallback={null}>
              <MenuItem onClick={handleEdit}>{t("edit")}</MenuItem>
            </PermissionGuard>
            <PermissionGuard permission="sub_customer_create" fallback={null}>
              <MenuItem onClick={handleCreateSubCustomer}>
                {t("createSubCustomer")}
              </MenuItem>
            </PermissionGuard>
            <PermissionGuard
              permissions={["sub_customer_access", "sub_customer_show"]}
              fallback={null}
            >
              <MenuItem onClick={handleViewSubCustomers}>
                {t("viewSubCustomers")}
              </MenuItem>
            </PermissionGuard>
          </Menu>
        </Box>
      )}
    </Box>
  );
}

export default Page;
