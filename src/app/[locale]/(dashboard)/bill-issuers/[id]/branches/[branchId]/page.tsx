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
import { getBranchById } from "@/lib/api";

const BranchDetailsPage = () => {
  const { id, branchId } = useParams<{
    id: string;
    branchId: string;
  }>();
  const t = useTranslations("app.branchDetails");
  const locale = useLocale();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["branchDetails", branchId],
    queryFn: () => getBranchById({ branchId: String(branchId) }),
    enabled: !!branchId,
  });

  const branch = data?.data?.data;

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !branch) {
    return (
      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">
          {t("loadError", { default: "Failed to load branch details." })}
        </Typography>
      </Box>
    );
  }

  const dash = "-";

  const booleanChip = (val: any) => (
    <Chip
      label={val ? t("yes", { default: "Yes" }) : t("no", { default: "No" })}
      color={val ? "success" : "default"}
      size="small"
    />
  );

  // ---- sections ----

  const generalRows = [
    { label: t("id"), value: branch.id ?? dash },
    { label: t("name"), value: branch.name ?? dash },
    { label: t("address"), value: branch.address ?? dash },
    {
      label: t("city"),
      value: branch.city?.name ?? branch.city_id ?? dash,
    },
    {
      label: t("area"),
      value: branch.area?.name ?? branch.area_id ?? dash,
    },
  ];

  const locationRows = [
    { label: t("longitude"), value: branch.longitude ?? dash },
    { label: t("latitude"), value: branch.latitude ?? dash },
  ];

  const systemRows = [
    {
      label: t("billIssuerId"),
      value: branch.bill_issuer_id ?? id ?? dash,
    },
    {
      label: t("userId"),
      value: branch.user_id ?? dash,
    },
    {
      label: t("createdAt"),
      value:
        branch.created_at && formatDate(branch.created_at, locale as string),
    },
    {
      label: t("updatedAt"),
      value:
        branch.updated_at && formatDate(branch.updated_at, locale as string),
    },
    {
      label: t("deletedAt"),
      value:
        branch.deleted_at && formatDate(branch.deleted_at, locale as string),
    },
  ];

  // If backend ever attaches media/logo to branches, handle similarly
  const logo = branch.logo || branch.media?.[0];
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
    { id: "location", title: t("section_location"), rows: locationRows },
    { id: "system", title: t("section_system"), rows: systemRows },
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
          {t("title")} {branch.name ? `- ${branch.name}` : ""}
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

export default BranchDetailsPage;
