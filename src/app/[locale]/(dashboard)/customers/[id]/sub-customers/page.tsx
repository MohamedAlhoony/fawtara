"use client";

import React, { useState, useMemo } from "react";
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
  Button,
  IconButton,
  Menu,
  MenuItem,
  TextField,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useParams, useRouter } from "next/navigation";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { getCustomerSubCustomers, getCustomerDetails } from "@/lib/api";
import { PermissionGuard } from "@/components/PermissionGuard";
import { PersonAdd } from "@mui/icons-material";

function Page() {
  const t = useTranslations("app.subCustomers");
  const locale = useLocale();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const customerId = params.id;

  // fetch parent customer for title
  const { data: customerDetailsRes } = useQuery({
    queryKey: ["customerDetails", customerId],
    queryFn: () => getCustomerDetails({ id: customerId }),
    enabled: !!customerId,
    staleTime: 60_000,
  });
  const customer = customerDetailsRes?.data?.data;
  const customerName = customer?.name ?? "";

  // fetch sub customers
  const {
    data: subCustomersRes,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["subCustomers", customerId],
    queryFn: () => getCustomerSubCustomers({ id: customerId }),
    enabled: !!customerId,
    staleTime: 5_000,
    select: (res) => res.data,
  });

  const subCustomers = subCustomersRes?.data ?? [];

  // options menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSubCustomerId, setSelectedSubCustomerId] = useState<
    number | null
  >(null);
  const openMenu = Boolean(anchorEl);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    subCustomerId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedSubCustomerId(subCustomerId);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedSubCustomerId(null);
  };

  const handleEdit = () => {
    if (!selectedSubCustomerId) return;
    router.push(
      `/${locale}/customers/${customerId}/sub-customers/${selectedSubCustomerId}/update`
    );
    handleCloseMenu();
  };

  // single global filter state (one for all of them)
  const [globalFilter, setGlobalFilter] = useState("");

  const filteredSubCustomers = useMemo(() => {
    const term = globalFilter.trim().toLowerCase();
    if (!term) return subCustomers;

    return subCustomers.filter((s: any) => {
      const id = (s.id ?? "").toString().toLowerCase();
      const name = (s.name ?? "").toString().toLowerCase();
      const phone = (s.phone ?? "").toString().toLowerCase();
      const whatsapp = (s.whatsapp_no ?? "").toString().toLowerCase();
      const email = (s.email ?? "").toString().toLowerCase();
      const customer = (s.customer?.name ?? s.customer_id ?? "")
        .toString()
        .toLowerCase();
      const user = (s.user?.full_name || s.user?.name || s.user_id || "")
        .toString()
        .toLowerCase();

      return (
        id.includes(term) ||
        name.includes(term) ||
        phone.includes(term) ||
        whatsapp.includes(term) ||
        email.includes(term) ||
        customer.includes(term) ||
        user.includes(term)
      );
    });
  }, [subCustomers, globalFilter]);

  // Export state
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const getExportData = (items: any[]) =>
    items.map((s: any) => ({
      [t("id")]: s.id,
      [t("name")]: s.name,
      [t("bankAccount")]: s.bank_account ?? "-",
      [t("phone")]: s.phone ?? "-",
      [t("whatsapp")]: s.whatsapp_no ?? "-",
      [t("email")]: s.email ?? "-",
      [t("customer")]: s.customer?.name ?? s.customer_id ?? "-",
      [t("user")]: s.user?.full_name || s.user?.name || s.user_id || "-",
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = filteredSubCustomers ?? [];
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
          {customerName ? ` - ${customerName}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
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
          <PermissionGuard permission="sub_customer_create" fallback={null}>
            <Button
              startIcon={<PersonAdd />}
              variant="contained"
              onClick={() =>
                router.push(
                  `/${locale}/customers/${customerId}/sub-customers/create`
                )
              }
            >
              {t("create") || "Create SubCustomer"}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      {/* Single global filter */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
        }}
      >
        <TextField
          size="small"
          sx={{ width: "250px" }}
          label={t("search") || t("name")}
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
        />
      </Box>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Typography color="error">
            {t("loadError", { default: "Failed to load data" })}
          </Typography>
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
                  <TableCell>{t("customer")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("details")}</TableCell>
                  <TableCell>{t("options")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSubCustomers?.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.id}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.bank_account ?? "-"}</TableCell>
                    <TableCell>{s.phone ?? "-"}</TableCell>
                    <TableCell>{s.whatsapp_no ?? "-"}</TableCell>
                    <TableCell>{s.email ?? "-"}</TableCell>
                    <TableCell>
                      {s.customer?.name || s.customer_id || "-"}
                    </TableCell>
                    <TableCell>
                      {s.user?.full_name || s.user?.name || s.user_id || "-"}
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={[
                          "sub_customer_access",
                          "sub_customer_show",
                        ]}
                        fallback={null}
                      >
                        <Button
                          size="small"
                          variant="text"
                          onClick={() =>
                            router.push(
                              `/${locale}/customers/${customerId}/sub-customers/${s.id}`
                            )
                          }
                        >
                          {t("viewDetails") || t("details")}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permission="sub_customer_edit"
                        fallback={null}
                      >
                        <IconButton
                          aria-label="options"
                          onClick={(e) => handleOpenMenu(e, s.id)}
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

          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleCloseMenu}>
            <PermissionGuard permission="sub_customer_edit" fallback={null}>
              <MenuItem onClick={handleEdit}>{t("edit")}</MenuItem>
            </PermissionGuard>
          </Menu>
        </Box>
      )}
    </Box>
  );
}

export default Page;
