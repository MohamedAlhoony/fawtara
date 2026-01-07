"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Toolbar,
  Button,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { getCustomerDetails, getCustomerSubCustomers } from "@/lib/api";
import { PermissionGuard } from "@/components/PermissionGuard";
import { formatDate } from "@/utils/helpers";

const CustomerDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("app.customerDetails");
  const locale = useLocale();
  const router = useRouter();

  // Options menu state for sub customers (only for edit)
  const [menuAnchorEl, setMenuAnchorEl] = React.useState<null | HTMLElement>(
    null
  );
  const [selectedSubCustomerId, setSelectedSubCustomerId] = React.useState<
    number | string | null
  >(null);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    subCustomerId: number | string
  ) => {
    setMenuAnchorEl(event.currentTarget);
    setSelectedSubCustomerId(subCustomerId);
  };

  const handleCloseMenu = () => {
    setMenuAnchorEl(null);
    setSelectedSubCustomerId(null);
  };

  const handleEdit = () => {
    if (!selectedSubCustomerId) return;
    // Adjust the path to match your routing for editing sub-customers
    router.push(
      `/${locale}/customers/${id}/sub-customers/${selectedSubCustomerId}/update`
    );
    handleCloseMenu();
  };

  const {
    data: customer,
    isLoading: loadingCustomer,
    error: customerError,
  } = useQuery({
    queryKey: ["customerDetails", id],
    queryFn: () => getCustomerDetails({ id }),
    enabled: !!id,
    select: (res) => res.data?.data,
  });

  const {
    data: subCustomersRes,
    isLoading: loadingSubCustomers,
    error: subCustomersError,
  } = useQuery({
    queryKey: ["customerSubCustomers", id],
    queryFn: () => getCustomerSubCustomers({ id }),
    enabled: !!id,
    select: (res) => res.data,
  });

  const subCustomers = subCustomersRes?.data ?? [];

  if (loadingCustomer || (!customer && !customerError)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (customerError || !customer) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load customer details." })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const dash = "-";

  const customerRows = [
    { label: t("id"), value: customer.id ?? dash },
    { label: t("name"), value: customer.name ?? dash },
    { label: t("bankAccount"), value: customer.bank_account ?? dash },
    { label: t("phone"), value: customer.phone ?? dash },
    { label: t("whatsapp"), value: customer.whatsapp_no ?? dash },
    { label: t("email"), value: customer.email ?? dash },
    { label: t("profileNumber"), value: customer.profile_number ?? dash },
    { label: t("nationalNumber"), value: customer.national_number ?? dash },
    { label: t("passportNumber"), value: customer.passport_number ?? dash },
    { label: t("billIssuerId"), value: customer.bill_issuer_id ?? dash },
    {
      label: t("createdAt"),
      value: customer.created_at
        ? formatDate(customer.created_at, locale)
        : dash,
    },
    {
      label: t("updatedAt"),
      value: customer.updated_at
        ? formatDate(customer.updated_at, locale)
        : dash,
    },
  ];

  const userRows = customer.user
    ? [
        { label: t("userName"), value: customer.user.name ?? dash },
        { label: t("userFullName"), value: customer.user.full_name ?? dash },
        { label: t("userPhone"), value: customer.user.phone ?? dash },
        { label: t("email"), value: customer.user.email ?? dash },
      ]
    : [];

  return (
    <Box sx={{ width: "100%" }}>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography sx={{ mb: 2 }} variant="h5" gutterBottom>
          {t("title")} {customer?.name ? `- ${customer.name}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      {/* Customer data section */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_customerData")}
        </Typography>
        <Table size="small">
          <TableBody>
            {customerRows.map((row, i) => (
              <TableRow key={i}>
                <TableCell sx={{ width: 260, fontWeight: 600 }}>
                  {row.label}
                </TableCell>
                <TableCell>{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* User data section (optional) */}
      {userRows.length > 0 && (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {t("section_userData")}
          </Typography>
          <Table size="small">
            <TableBody>
              {userRows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell sx={{ width: 260, fontWeight: 600 }}>
                    {row.label}
                  </TableCell>
                  <TableCell>{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Sub customers table */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_subCustomers")}
        </Typography>
        {loadingSubCustomers ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
            <CircularProgress size={20} />
          </Box>
        ) : subCustomersError ? (
          <Box sx={{ px: 2, py: 2 }}>
            <Typography color="error">
              {t("subCustomersLoadError", {
                default: "Failed to load sub customers.",
              })}
            </Typography>
          </Box>
        ) : subCustomers?.length ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("subCustomerId")}</TableCell>
                <TableCell>{t("subCustomerName")}</TableCell>
                <TableCell>{t("subCustomerPhone")}</TableCell>
                <TableCell>{t("subCustomerBankAccount")}</TableCell>
                <TableCell>{t("subCustomerCreatedAt")}</TableCell>
                <TableCell>
                  {t("details", { default: "View details" })}
                </TableCell>
                <TableCell>{t("options", { default: "Options" })}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subCustomers.map((sc: any) => (
                <TableRow key={sc.id}>
                  <TableCell>{sc.id}</TableCell>
                  <TableCell>{sc.name ?? dash}</TableCell>
                  <TableCell>{sc.phone ?? dash}</TableCell>
                  <TableCell>{sc.bank_account ?? dash}</TableCell>
                  <TableCell>
                    {sc.created_at ? formatDate(sc.created_at, locale) : dash}
                  </TableCell>
                  <TableCell>
                    <PermissionGuard
                      permissions={["sub_customer_access", "sub_customer_show"]}
                      fallback={null}
                    >
                      <Button
                        variant="text"
                        size="small"
                        onClick={() =>
                          router.push(
                            `/${locale}/customers/${id}/sub-customers/${sc.id}`
                          )
                        }
                      >
                        {t("viewDetails", { default: "View details" })}
                      </Button>
                    </PermissionGuard>
                  </TableCell>
                  <TableCell>
                    <PermissionGuard
                      permission="sub_customer_edit"
                      fallback={null}
                    >
                      <IconButton
                        size="small"
                        onClick={(e) => handleOpenMenu(e, sc.id)}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </PermissionGuard>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Box sx={{ px: 2, py: 2 }}>
            <Typography>{t("noSubCustomers")}</Typography>
          </Box>
        )}
      </TableContainer>

      {/* Options menu for sub customers (only Edit now) */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleCloseMenu}
      >
        <PermissionGuard permission="sub_customer_edit" fallback={null}>
          <MenuItem onClick={handleEdit}>
            {t("edit", { default: "Edit" })}
          </MenuItem>
        </PermissionGuard>
      </Menu>
    </Box>
  );
};

export default CustomerDetailsPage;
