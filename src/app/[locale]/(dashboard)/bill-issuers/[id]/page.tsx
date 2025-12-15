"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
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
  Chip,
  Toolbar,
  Avatar,
  Link as MUILink,
  Button,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/utils/helpers";
import { getBillIssuerById } from "@/lib/api";

const BillIssuerDetailsPage = () => {
  const { id }: { id: string } = useParams();
  const t = useTranslations("app.billIssuerDetails");
  const locale = useLocale();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["billIssuerDetails", id],
    queryFn: () => getBillIssuerById({ billIssuerId: id }),
  });

  const billIssuer = data?.data?.data;

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !billIssuer) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load bill issuer details." })}
        </Typography>
      </Box>
    );
  }

  const dash = "-";
  const isArabic = locale?.startsWith("ar");

  const displayName = isArabic
    ? billIssuer.name_ar || billIssuer.name_en
    : billIssuer.name_en || billIssuer.name_ar;

  const yes = t("yes", { default: "Yes" });
  const no = t("no", { default: "No" });

  const commissionTypeLabel = (v: string | null | undefined) =>
    v ? t(`commissionTypes.${v}`, { default: v }) : dash;

  const booleanChip = (val: any) => (
    <Chip
      label={val ? yes : no}
      color={val ? "success" : "default"}
      size="small"
    />
  );

  // ---- sections ----

  const generalRows = [
    { label: t("id"), value: billIssuer.id ?? dash },
    { label: t("nameAr"), value: billIssuer.name_ar ?? dash },
    { label: t("nameEn"), value: billIssuer.name_en ?? dash },
    {
      label: t("category"),
      value: billIssuer.category
        ? t(`categories.${billIssuer.category}`, {
            default: billIssuer.category,
          })
        : dash,
    },
    { label: t("email"), value: billIssuer.email ?? dash },
    {
      label: t("authorizedEmployee"),
      value: billIssuer.authorized_employee ?? dash,
    },
    {
      label: t("authorizedPhone"),
      value: billIssuer.authorized_phone ?? dash,
    },
    {
      label: t("activityType"),
      value: billIssuer.activity_type?.name ?? dash,
    },
  ];

  const commissionRows = [
    {
      label: t("commissionType"),
      value: commissionTypeLabel(billIssuer.commission_type),
    },
    {
      label: t("commissionValue"),
      value: billIssuer.commission_value ?? dash,
    },
    {
      label: t("becomCommissionType"),
      value: commissionTypeLabel(billIssuer.becom_commission_type),
    },
    {
      label: t("becomCommissionValue"),
      value: billIssuer.becom_commission_value ?? dash,
    },
    {
      label: t("canCreatePrePaid"),
      value: booleanChip(billIssuer.can_create_pre_paid_invoices),
    },
  ];

  const systemRows = [
    { label: t("apiKey"), value: billIssuer.api_key ?? dash },
    {
      label: t("createdAt"),
      value:
        billIssuer.created_at &&
        formatDate(billIssuer.created_at, locale as string),
    },
    {
      label: t("updatedAt"),
      value:
        billIssuer.updated_at &&
        formatDate(billIssuer.updated_at, locale as string),
    },
    {
      label: t("isDefaultPaymentsAllowed"),
      value: booleanChip(billIssuer.is_default_payments_allowed),
    },
    {
      label: t("bankPaymentId"),
      value: billIssuer.bank_payment_id ?? dash,
    },
  ];

  const relationsRows = [
    {
      label: t("ownerUser"),
      value:
        billIssuer.user?.full_name ||
        billIssuer.user?.name ||
        billIssuer.user_id ||
        dash,
    },
  ];

  const logo = billIssuer.logo || billIssuer.media?.[0];
  const mediaRows = [
    {
      label: t("logoPreview"),
      value:
        logo?.thumbnail || logo?.preview ? (
          <Avatar
            src={logo?.thumbnail || logo?.preview}
            alt={logo?.name || "logo"}
            variant="rounded"
            sx={{ width: 80, height: 80 }}
          />
        ) : (
          dash
        ),
    },
    {
      label: t("logoFileName"),
      value: logo?.file_name ?? dash,
    },
    {
      label: t("logoMimeType"),
      value: logo?.mime_type ?? dash,
    },
    {
      label: t("logoUrl"),
      value: logo?.url ? (
        <MUILink href={logo.url} target="_blank" rel="noopener noreferrer">
          {t("openLogo", { default: "Open logo" })}
        </MUILink>
      ) : (
        dash
      ),
    },
  ];

  const sections = [
    { id: "general", title: t("section_general"), rows: generalRows },
    { id: "commission", title: t("section_commission"), rows: commissionRows },
    { id: "system", title: t("section_system"), rows: systemRows },
    { id: "relations", title: t("section_relations"), rows: relationsRows },
    { id: "media", title: t("section_media"), rows: mediaRows },
  ];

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
          {t("title")} {displayName ? `- ${displayName}` : ""}
        </Typography>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      {sections.map((section) => (
        <TableContainer key={section.id} component={Paper} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
            {section.title}
          </Typography>
          <Table size="small">
            <TableBody>
              {section.rows.map((row, i) => (
                <TableRow key={i}>
                  <TableCell sx={{ width: 260, fontWeight: 600 }}>
                    {row.label}
                  </TableCell>
                  <TableCell>{row.value || dash}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ))}
    </Box>
  );
};

export default BillIssuerDetailsPage;
