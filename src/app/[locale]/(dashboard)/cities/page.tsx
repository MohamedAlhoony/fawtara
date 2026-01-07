"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Toolbar,
  Typography,
  TextField,
  Grid,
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
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Add } from "@mui/icons-material";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";
import { formatDate } from "@/utils/helpers";
import { getCitiesList } from "@/lib/api";

function Page() {
  const t = useTranslations("app.cities");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // pagination and filter from URL
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 10)
  );
  const [searchText, setSearchText] = useState<string>(
    searchParams.get("searchText") || ""
  );

  // sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    if (searchText) params.set("searchText", searchText.trim());
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, searchText, router]);

  // data query
  const { data, isLoading, isError } = useQuery({
    queryKey: ["citiesList", page, rowsPerPage],
    queryFn: async () => {
      const res = await getCitiesList({ page, limit: rowsPerPage });
      return {
        data: res?.data.data,
      };
    },
    staleTime: 5000,
  });

  // client-side search
  const allCities = data?.data?.data ?? [];
  const cities = searchText
    ? allCities.filter((a: any) =>
        a.name?.toLowerCase().includes(searchText.trim().toLowerCase())
      )
    : allCities;
  const currentPage = data?.data?.current_page ?? 1;
  const lastPage = data?.data?.last_page ?? 1;

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllCities = async () => {
    const res = await getCitiesList({ page: 1, limit: 1000000 });
    let items = res?.data?.data ?? [];
    if (searchText) {
      items = items.filter((a: any) =>
        a.name?.toLowerCase().includes(searchText.trim().toLowerCase())
      );
    }
    return items;
  };

  const getExportData = (items: any[]) =>
    items.map((a) => ({
      [t("id")]: a.id,
      [t("name")]: a.name,
      [t("user")]: a.user?.full_name || a.user?.name || a.user_id,
      [t("createdAt")]: a.created_at,
      [t("status")]: a.deleted_at ? t("inactive") : t("active"),
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllCities();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  const handleClearFilters = () => {
    setSearchText("");
    setPage(1);
  };

  // actions menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuCityId, setMenuCityId] = useState<number | null>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    cityId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setMenuCityId(cityId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuCityId(null);
  };

  const handleEditCity = () => {
    if (menuCityId == null) return;
    router.push(`/${locale}/cities/${menuCityId}/update`);
    handleMenuClose();
  };

  // Add handler for displaying areas
  const handleShowAreas = (city: any) => {
    router.push(`/${locale}/cities/${city.id}/areas`);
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
          <Button
            onClick={handleClearFilters}
            variant="outlined"
            color="secondary"
          >
            {t("clearFilters")}
          </Button>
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
          <PermissionGuard permission="city_create" fallback={null}>
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() => router.push(`/${locale}/cities/create`)}
            >
              {t("newCity")}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            label={t("search")}
            variant="outlined"
            fullWidth
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (e.target.value.trim()) {
                setPage(1);
              }
            }}
            helperText={t("searchHelper")}
          />
        </Grid>
      </Grid>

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
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("createdAt")}</TableCell>
                  {/* <TableCell>{t("status")}</TableCell> */}
                  <TableCell>{t("areas") || "Areas"}</TableCell>
                  <TableCell>{t("actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cities.map((a: any) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.id}</TableCell>
                    <TableCell>{a.name}</TableCell>
                    <TableCell>
                      {a.user?.full_name || a.user?.name || a.user_id}
                    </TableCell>
                    <TableCell>
                      {a.created_at ? formatDate(a.created_at, locale) : "-"}
                    </TableCell>
                    {/* <TableCell>
                      {a.deleted_at ? t("inactive") : t("active")}
                    </TableCell> */}
                    <TableCell>
                      <PermissionGuard permission="city_access" fallback={null}>
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => handleShowAreas(a)}
                        >
                          {t("showAreas") || "Show Areas"}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard permission="city_edit" fallback={null}>
                        <IconButton
                          size="small"
                          disabled={!!a.deleted_at}
                          onClick={(e) => handleMenuOpen(e, a.id)}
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
        </Box>
      )}

      {/* actions menu */}
      <Menu anchorEl={anchorEl} open={menuOpen} onClose={handleMenuClose}>
        <PermissionGuard permission="city_edit" fallback={null}>
          <MenuItem onClick={handleEditCity}>{t("edit")}</MenuItem>
        </PermissionGuard>
      </Menu>
    </Box>
  );
}

export default Page;
