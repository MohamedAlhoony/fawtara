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
  Switch,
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
import {
  getUsersList,
  getUsersSearchText,
  enableUsreStatus,
  disableUserStatus,
} from "@/lib/api";

function Page() {
  const t = useTranslations("app.users");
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
  const [debouncedSearchText, setDebouncedSearchText] =
    useState<string>(searchText);

  // debounce search text
  useEffect(() => {
    const h = setTimeout(() => setDebouncedSearchText(searchText.trim()), 500);
    return () => clearTimeout(h);
  }, [searchText]);

  // sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    if (debouncedSearchText) params.set("searchText", debouncedSearchText);
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, debouncedSearchText, router]);

  // data query
  const { data, isLoading, isError } = useQuery({
    queryKey: ["usersList", page, rowsPerPage, debouncedSearchText],
    queryFn: async () => {
      if (debouncedSearchText) {
        const res = await getUsersSearchText({
          searchText: debouncedSearchText,
        });
        const list = res?.data?.data ?? [];
        return {
          mode: "bySearchText" as const,
          data: Array.isArray(list) ? list : [list],
        };
      }
      const res = await getUsersList({
        page,
        limit: rowsPerPage,
      });
      return {
        mode: "paginated" as const,
        data: res?.data?.data,
      };
    },
    staleTime: 5000,
  });

  const mode = data?.mode as "bySearchText" | "paginated" | undefined;
  const users =
    mode === "bySearchText" ? data?.data ?? [] : data?.data?.data ?? [];
  const currentPage =
    mode === "bySearchText" ? 1 : data?.data?.current_page ?? 1;
  const lastPage = mode === "bySearchText" ? 1 : data?.data?.last_page ?? 1;

  // export
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllUsers = async () => {
    if (debouncedSearchText) {
      const res = await getUsersSearchText({
        searchText: debouncedSearchText,
      });
      const list = res?.data?.data ?? [];
      return Array.isArray(list) ? list : [list];
    }
    const res = await getUsersList({
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((u) => ({
      [t("id")]: u.id,
      [t("name")]: u.name,
      [t("fullName")]: u.full_name,
      [t("email")]: u.email,
      [t("phone")]: u.phone,
      [t("billIssuer")]:
        u.bill_issuer?.name_ar || u.bill_issuer?.name_en || u.bill_issuer_id,
      [t("roles")]: (u.roles || []).map((r: any) => r.title).join(", "),
      [t("createdAt")]: u.created_at,
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllUsers();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  const handleClearFilters = () => {
    setSearchText("");
    setDebouncedSearchText("");
    setPage(1);
  };

  // status toggle + confirmation dialog
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingUser, setPendingUser] = useState<{
    id: number | null;
    enabled: boolean;
  }>({ id: null, enabled: true });
  const [statusLoading, setStatusLoading] = useState(false);

  const openConfirm = (userId: number, nextEnabled: boolean) => {
    setPendingUser({ id: userId, enabled: nextEnabled });
    setConfirmOpen(true);
  };

  const handleConfirmClose = () => {
    setConfirmOpen(false);
    setPendingUser({ id: null, enabled: true });
  };

  const handleConfirmProceed = async () => {
    if (!pendingUser.id) return;
    setStatusLoading(true);
    try {
      if (pendingUser.enabled) {
        await enableUsreStatus({ userId: String(pendingUser.id) });
      } else {
        await disableUserStatus({ userId: String(pendingUser.id) });
      }
      await queryClient.invalidateQueries({
        queryKey: ["usersList"],
      });
    } finally {
      setStatusLoading(false);
      handleConfirmClose();
    }
  };

  // actions menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUserId, setMenuUserId] = useState<number | null>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    userId: number
  ) => {
    setAnchorEl(event.currentTarget);
    setMenuUserId(userId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuUserId(null);
  };

  const handleViewDetails = (id: number) => {
    router.push(`/${locale}/users/${id}`);
  };

  const handleEditUser = () => {
    if (menuUserId == null) return;
    router.push(`/${locale}/users/${menuUserId}/update`);
    handleMenuClose();
  };

  return (
    <PermissionGuard permission="user_access">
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
              onClick={() => router.push(`/${locale}/users/create`)}
            >
              {t("newUser")}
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
                    <TableCell>{t("fullName")}</TableCell>
                    <TableCell>{t("email")}</TableCell>
                    <TableCell>{t("phone")}</TableCell>
                    <TableCell>{t("billIssuer")}</TableCell>
                    <TableCell>{t("roles")}</TableCell>
                    <TableCell>{t("createdAt")}</TableCell>
                    <TableCell>{t("status")}</TableCell>
                    <TableCell>{t("details")}</TableCell>
                    <TableCell>{t("actions")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u: any) => (
                    <TableRow key={u.id}>
                      <TableCell>{u.id}</TableCell>
                      <TableCell>{u.name}</TableCell>
                      <TableCell>{u.full_name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>{u.phone}</TableCell>
                      <TableCell>
                        {u.bill_issuer?.name_ar ||
                          u.bill_issuer?.name_en ||
                          u.bill_issuer_id}
                      </TableCell>
                      <TableCell>
                        {(u.roles || []).map((r: any) => (
                          <Chip
                            key={r.id}
                            label={r.title}
                            size="small"
                            sx={{ mr: 0.5, mb: 0.5 }}
                          />
                        ))}
                      </TableCell>
                      <TableCell>
                        {u.created_at ? formatDate(u.created_at, locale) : "-"}
                      </TableCell>
                      <TableCell>
                        {/* assume deleted_at === null => active */}
                        <Switch
                          color="primary"
                          checked={!u.deleted_at}
                          onChange={() =>
                            openConfirm(u.id, Boolean(u.deleted_at))
                          }
                          disabled={statusLoading}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => handleViewDetails(u.id)}
                        >
                          {t("viewDetails")}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, u.id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* hide pagination when searching */}
            {mode !== "bySearchText" && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                <Pagination
                  count={lastPage || 0}
                  page={currentPage || 1}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                />
              </Box>
            )}
          </Box>
        )}

        {/* actions menu */}
        <Menu anchorEl={anchorEl} open={menuOpen} onClose={handleMenuClose}>
          <MenuItem onClick={handleEditUser}>{t("edit")}</MenuItem>
        </Menu>

        {/* status confirm dialog */}
        <Dialog open={confirmOpen} onClose={handleConfirmClose}>
          <DialogTitle>{t("statusConfirmTitle")}</DialogTitle>
          <DialogContent>
            <DialogContentText>
              {pendingUser.enabled
                ? t("statusConfirmEnable")
                : t("statusConfirmDisable")}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleConfirmClose} disabled={statusLoading}>
              {t("cancel")}
            </Button>
            <Button
              onClick={handleConfirmProceed}
              color="primary"
              variant="contained"
              disabled={statusLoading}
            >
              {t("proceed")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </PermissionGuard>
  );
}

export default Page;
