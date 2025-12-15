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
  Pagination,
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
import { useRouter, useSearchParams } from "next/navigation";
import { getBillIssuerBranchesList } from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";

function Page() {
  const t = useTranslations("app.billIssuerBranches");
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

  const [search, setSearch] = useState<string>("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bill-issuer-branches", page, rowsPerPage],
    queryFn: () =>
      getBillIssuerBranchesList({
        page,
        limit: rowsPerPage,
      }),
    staleTime: 5000,
  });

  const rawBranches: any[] = data?.data?.data ?? data?.data ?? [];
  // if backend later adds pagination meta, adapt here
  const totalItems = Array.isArray(rawBranches) ? rawBranches.length : 0;
  const lastPage = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const currentPage = Math.min(page, lastPage);

  // client-side filter (single filter for all string-ish fields)
  const filteredBranches = useMemo(() => {
    if (!search.trim()) return rawBranches;
    const q = search.toLowerCase();
    return rawBranches.filter((b) => {
      const cityName = b.city?.name ?? "";
      const billIssuerNameAr = b.bill_issuer?.name_ar ?? "";
      const billIssuerNameEn = b.bill_issuer?.name_en ?? "";
      const userName = b.user?.full_name || b.user?.name || "";
      const valuesToCheck = [
        b.id,
        b.name,
        b.address,
        b.longitude,
        b.latitude,
        b.city_id,
        b.area_id,
        b.bill_issuer_id,
        b.user_id,
        cityName,
        billIssuerNameAr,
        billIssuerNameEn,
        userName,
      ];
      return valuesToCheck
        .filter((v) => v !== null && v !== undefined)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [rawBranches, search]);

  // paginate after filter (pure client-side)
  const paginatedBranches = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredBranches.slice(start, start + rowsPerPage);
  }, [filteredBranches, currentPage, rowsPerPage]);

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
    router.push(`/${locale}/bill-issuer-branches/${selectedBranchId}/update`);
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
          {t("title", { default: "Bill Issuer Branches" })}
        </Typography>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <TextField
            size="small"
            label={t("search", { default: "Search" })}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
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
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddBusinessIcon />}
            onClick={() =>
              router.push(`/${locale}/bill-issuer-branches/create`)
            }
          >
            {t("createBranch", { default: "Create Branch" })}
          </Button>
        </Box>
      </Toolbar>

      {/* rowsPerPage selector */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mb: 1,
        }}
      >
        <TextField
          select
          size="small"
          label={t("rowsPerPage", { default: "Rows per page" })}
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
                  <TableCell>{t("options", { default: "Options" })}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedBranches.map((b: any) => (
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
                      <IconButton
                        aria-label="options"
                        onClick={(e) => handleOpenMenu(e, b.id)}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedBranches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={12}>
                      <Typography align="center">
                        {t("noData", { default: "No branches found" })}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
            <Pagination
              count={lastPage || 1}
              page={currentPage || 1}
              onChange={(_, value) => setPage(value)}
              color="primary"
            />
          </Box>

          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleCloseMenu}>
            <MenuItem onClick={handleEdit}>
              {t("edit", { default: "Edit" })}
            </MenuItem>
          </Menu>
        </Box>
      )}
    </Box>
  );
}

export default Page;
