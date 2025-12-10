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
  TableRow,
  Paper,
  Toolbar,
  Button,
} from "@mui/material";
import { getSubCustomerDetails } from "@/lib/api";
import { formatDate } from "@/utils/helpers";

const SubCustomerDetailsPage: React.FC = () => {
  const { id, subId } = useParams<{ id: string; subId: string }>();
  const t = useTranslations("app.subCustomerDetails");
  const locale = useLocale();
  const router = useRouter();

  const {
    data: subCustomer,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["subCustomerDetails", subId],
    queryFn: () => getSubCustomerDetails({ id: subId }),
    enabled: !!subId,
    select: (res) => res.data?.data,
  });

  if (isLoading || (!subCustomer && !error)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !subCustomer) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load sub customer details." })}
        </Typography>
        <Button sx={{ mt: 2 }} variant="outlined" onClick={() => router.back()}>
          {t("back", { default: "Back" })}
        </Button>
      </Box>
    );
  }

  const dash = "-";

  const subCustomerRows = [
    { label: t("id"), value: subCustomer.id ?? dash },
    { label: t("name"), value: subCustomer.name ?? dash },
    { label: t("bankAccount"), value: subCustomer.bank_account ?? dash },
    { label: t("phone"), value: subCustomer.phone ?? dash },
    { label: t("whatsapp"), value: subCustomer.whatsapp_no ?? dash },
    { label: t("email"), value: subCustomer.email ?? dash },
    { label: t("customerId"), value: subCustomer.customer_id ?? dash },
    { label: t("userId"), value: subCustomer.user_id ?? dash },
    {
      label: t("createdAt"),
      value: subCustomer.created_at
        ? formatDate(subCustomer.created_at, locale)
        : dash,
    },
    {
      label: t("updatedAt"),
      value: subCustomer.updated_at
        ? formatDate(subCustomer.updated_at, locale)
        : dash,
    },
  ];

  const customer = subCustomer.customer;
  const customerRows = customer
    ? [
        { label: t("customerName"), value: customer.name ?? dash },
        {
          label: t("customerBankAccount"),
          value: customer.bank_account ?? dash,
        },
        { label: t("customerPhone"), value: customer.phone ?? dash },
        { label: t("customerWhatsapp"), value: customer.whatsapp_no ?? dash },
        { label: t("customerEmail"), value: customer.email ?? dash },
        {
          label: t("customerProfileNumber"),
          value: customer.profile_number ?? dash,
        },
        {
          label: t("customerNationalNumber"),
          value: customer.national_number ?? dash,
        },
        {
          label: t("customerPassportNumber"),
          value: customer.passport_number ?? dash,
        },
        {
          label: t("customerBillIssuerId"),
          value: customer.bill_issuer_id ?? dash,
        },
        {
          label: t("customerCreatedAt"),
          value: customer.created_at
            ? formatDate(customer.created_at, locale)
            : dash,
        },
        {
          label: t("customerUpdatedAt"),
          value: customer.updated_at
            ? formatDate(customer.updated_at, locale)
            : dash,
        },
      ]
    : [];

  const user = subCustomer.user;
  const userRows = user
    ? [
        { label: t("userName"), value: user.name ?? dash },
        { label: t("userFullName"), value: user.full_name ?? dash },
        { label: t("userPhone"), value: user.phone ?? dash },
        { label: t("userEmail"), value: user.email ?? dash },
        {
          label: t("userCreatedAt"),
          value: user.created_at ? formatDate(user.created_at, locale) : dash,
        },
        {
          label: t("userUpdatedAt"),
          value: user.updated_at ? formatDate(user.updated_at, locale) : dash,
        },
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
          {t("title")} {subCustomer?.name ? `- ${subCustomer.name}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      {/* Sub-customer data section */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
          {t("section_subCustomerData")}
        </Typography>
        <Table size="small">
          <TableBody>
            {subCustomerRows.map((row, i) => (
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

      {/* Parent customer data section (optional) */}
      {customerRows.length > 0 && (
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
      )}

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
    </Box>
  );
};

export default SubCustomerDetailsPage;
