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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Add } from "@mui/icons-material";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";
import { formatDate } from "@/utils/helpers";
import { getRolesList } from "@/lib/api";

function Page() {
  const t = useTranslations("app.roles");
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

  // data query (no searchText in queryKey or queryFn)
  const { data, isLoading, isError } = useQuery({
    queryKey: ["rolesList", page, rowsPerPage],
    queryFn: async () => {
      const res = await getRolesList({
        page,
        limit: rowsPerPage,
      });
      return {
        data: res?.data?.data,
      };
    },
    staleTime: 5000,
  });

  // client-side search
  const allRoles = data?.data?.data ?? [];
  const roles = searchText
    ? allRoles.filter((r: any) =>
        r.title?.toLowerCase().includes(searchText.trim().toLowerCase())
      )
    : allRoles;
  const currentPage = data?.data?.current_page ?? 1;
  const lastPage = data?.data?.last_page ?? 1;

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllRoles = async () => {
    const res = await getRolesList({
      page: 1,
      limit: 1000000,
    });
    let roles = res?.data?.data?.data ?? [];
    if (searchText) {
      roles = roles.filter((r: any) =>
        r.title?.toLowerCase().includes(searchText.trim().toLowerCase())
      );
    }
    return roles;
  };

  const getExportData = (items: any[]) =>
    items.map((r) => ({
      [t("id")]: r.id,
      [t("title")]: r.title,
      [t("user")]: r.user?.full_name || r.user?.name || r.user_id,
      [t("createdAt")]: r.created_at,
      [t("permissions")]: (r.permissions || [])
        .map((p: any) => p.title)
        .join(", "),
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllRoles();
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
  const [menuRoleId, setMenuRoleId] = useState<number | null>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    roleId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setMenuRoleId(roleId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuRoleId(null);
  };

  const handleViewDetails = (id: number) => {
    router.push(`/${locale}/roles/${id}`);
  };

  const handleEditRole = () => {
    if (menuRoleId == null) return;
    router.push(`/${locale}/roles/${menuRoleId}/update`);
    handleMenuClose();
  };

  return (
    <PermissionGuard permission="role_access">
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
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() => router.push(`/${locale}/roles/create`)}
            >
              {t("newRole")}
            </Button>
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
                    {/* <TableCell>{t("permissions")}</TableCell> */}
                    <TableCell>{t("details")}</TableCell>
                    <TableCell>{t("actions")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {roles.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.id}</TableCell>
                      <TableCell>{r.title}</TableCell>
                      <TableCell>
                        {r.user?.full_name || r.user?.name || r.user_id}
                      </TableCell>
                      <TableCell>
                        {r.created_at ? formatDate(r.created_at, locale) : "-"}
                      </TableCell>
                      {/* <TableCell>
                      {(r.permissions || []).map((p: any) => (
                        <Chip
                          key={p.id}
                          label={p.title}
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </TableCell> */}
                      <TableCell>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => handleViewDetails(r.id)}
                        >
                          {t("viewDetails")}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, r.id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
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
          <MenuItem onClick={handleEditRole}>{t("edit")}</MenuItem>
        </Menu>
      </Box>
    </PermissionGuard>
  );
}

export default Page;
