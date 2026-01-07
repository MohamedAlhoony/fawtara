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
  TextField,
  MenuItem,
  IconButton,
  Menu,
  Button,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useParams, useRouter } from "next/navigation";
import { getBillIssuerBranchesList, getBillIssuerById } from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.billIssuerBranches");
  const locale = useLocale();
  const router = useRouter();
  const { id }: { id: string } = useParams();

  // fetch bill issuer details
  const {
    data: billIssuerResp,
    isLoading: isIssuerLoading,
    isError: isIssuerError,
  } = useQuery({
    queryKey: ["bill-issuer-by-id", id],
    queryFn: () => getBillIssuerById({ billIssuerId: id }),
    staleTime: 5000,
  });

  const billIssuer = billIssuerResp?.data?.data ?? billIssuerResp?.data ?? null;
  const billIssuerName =
    billIssuer?.name_ar || billIssuer?.name_en || billIssuer?.name || "-";

  // replace `search` with globalFilter like sub-customers page
  const [globalFilter, setGlobalFilter] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bill-issuer-branches", id],
    queryFn: () => getBillIssuerBranchesList({ billIssuerId: id }),
    staleTime: 5000,
  });

  const rawBranches: any[] = data?.data?.data ?? data?.data ?? [];

  // global filter implementation similar to sub-customers page
  const filteredBranches = useMemo(() => {
    const term = globalFilter.trim().toLowerCase();
    if (!term) return rawBranches;

    return rawBranches.filter((b: any) => {
      const id = (b.id ?? "").toString().toLowerCase();
      const name = (b.name ?? "").toString().toLowerCase();
      const address = (b.address ?? "").toString().toLowerCase();
      const longitude = (b.longitude ?? "").toString().toLowerCase();
      const latitude = (b.latitude ?? "").toString().toLowerCase();
      const city = (b.city?.name ?? b.city_id ?? "").toString().toLowerCase();
      const area = (b.area_id ?? "").toString().toLowerCase();
      const billIssuerAr = (b.bill_issuer?.name_ar ?? "")
        .toString()
        .toLowerCase();
      const billIssuerEn = (b.bill_issuer?.name_en ?? "")
        .toString()
        .toLowerCase();
      const user = (b.user?.full_name || b.user?.name || b.user_id || "")
        .toString()
        .toLowerCase();

      return (
        id.includes(term) ||
        name.includes(term) ||
        address.includes(term) ||
        longitude.includes(term) ||
        latitude.includes(term) ||
        city.includes(term) ||
        area.includes(term) ||
        billIssuerAr.includes(term) ||
        billIssuerEn.includes(term) ||
        user.includes(term)
      );
    });
  }, [rawBranches, globalFilter]);

  // options menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const openMenu = Boolean(anchorEl);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    branchId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedBranchId(branchId);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedBranchId(null);
  };

  const handleEdit = () => {
    if (!selectedBranchId) return;
    // adjust route as needed
    router.push(
      `/${locale}/bill-issuers/${id}/branches/${selectedBranchId}/update`
    );
    handleCloseMenu();
  };

  // Export state
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const getExportData = (items: any[]) =>
    items.map((b: any) => ({
      [t("id")]: b.id,
      [t("name")]: b.name,
      [t("address")]: b.address ?? "-",
      [t("longitude")]: b.longitude ?? "-",
      [t("latitude")]: b.latitude ?? "-",
      [t("city")]: b.city?.name ?? "-",
      [t("areaId")]: b.area_id ?? "-",
      [t("billIssuerArabicName")]: b.bill_issuer?.name_ar ?? "-",
      [t("billIssuerEnglishName")]: b.bill_issuer?.name_en ?? "-",
      [t("user")]: b.user?.full_name || b.user?.name || b.user_id || "-",
      [t("createdAt")]: b.created_at ?? "-",
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      // export all filtered items (not just current page)
      return getExportData(filteredBranches);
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
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h5" mb={2} gutterBottom>
          {t("title", { default: "Bill Issuer Branches" })}{" "}
          {!isIssuerLoading && !isIssuerError && billIssuerName !== "-" && (
            <Typography
              component="span"
              variant="h6"
              sx={{ ml: 1, fontWeight: 400, color: "text.secondary" }}
            >
              ({billIssuerName})
            </Typography>
          )}
        </Typography>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <ExportButtons
            data={[]}
            fileName={t("title", { default: "Bill Issuer Branches" })}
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
          <PermissionGuard permission="branch_create" fallback={null}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddBusinessIcon />}
              onClick={() =>
                router.push(`/${locale}/bill-issuers/${id}/branches/create`)
              }
            >
              {t("createBranch", { default: "Create Branch" })}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      {/* Single global filter row (same place as sub-customers page) */}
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
          label={t("search", { default: "Search" })}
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
            {t("loadError", { default: "Error loading branches" })}
          </Typography>
        </Box>
      ) : (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("id", { default: "ID" })}</TableCell>
                  <TableCell>{t("name", { default: "Name" })}</TableCell>
                  <TableCell>{t("address", { default: "Address" })}</TableCell>
                  <TableCell>
                    {t("longitude", { default: "Longitude" })}
                  </TableCell>
                  <TableCell>
                    {t("latitude", { default: "Latitude" })}
                  </TableCell>
                  <TableCell>{t("city", { default: "City" })}</TableCell>
                  <TableCell>{t("areaId", { default: "Area ID" })}</TableCell>
                  <TableCell>
                    {t("billIssuerArabicName", {
                      default: "Bill Issuer (AR)",
                    })}
                  </TableCell>
                  <TableCell>
                    {t("billIssuerEnglishName", {
                      default: "Bill Issuer (EN)",
                    })}
                  </TableCell>
                  <TableCell>{t("user", { default: "User" })}</TableCell>
                  <TableCell>
                    {t("createdAt", { default: "Created At" })}
                  </TableCell>
                  <TableCell>{t("details", { default: "Details" })}</TableCell>
                  <TableCell>{t("options", { default: "Options" })}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBranches.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.id}</TableCell>
                    <TableCell>{b.name}</TableCell>
                    <TableCell>{b.address ?? "-"}</TableCell>
                    <TableCell>{b.longitude ?? "-"}</TableCell>
                    <TableCell>{b.latitude ?? "-"}</TableCell>
                    <TableCell>{b.city?.name ?? "-"}</TableCell>
                    <TableCell>{b.area_id ?? "-"}</TableCell>
                    <TableCell>{b.bill_issuer?.name_ar ?? "-"}</TableCell>
                    <TableCell>{b.bill_issuer?.name_en ?? "-"}</TableCell>
                    <TableCell>
                      {b.user?.full_name || b.user?.name || b.user_id || "-"}
                    </TableCell>
                    <TableCell>{b.created_at ?? "-"}</TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={["branch_access", "branch_show"]}
                        fallback={null}
                      >
                        <Button
                          size="small"
                          variant="text"
                          onClick={() =>
                            router.push(
                              `/${locale}/bill-issuers/${id}/branches/${b.id}`
                            )
                          }
                        >
                          {t("viewDetails", {
                            default: t("details", { default: "Details" }),
                          })}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard permission="branch_edit" fallback={null}>
                        <IconButton
                          aria-label="options"
                          onClick={(e) => handleOpenMenu(e, b.id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </PermissionGuard>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredBranches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={13}>
                      <Typography align="center">
                        {t("noData", { default: "No branches found" })}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleCloseMenu}>
            <PermissionGuard permission="branch_edit" fallback={null}>
              <MenuItem onClick={handleEdit}>
                {t("edit", { default: "Edit" })}
              </MenuItem>
            </PermissionGuard>
          </Menu>
        </Box>
      )}
    </Box>
  );
}

export default Page;
