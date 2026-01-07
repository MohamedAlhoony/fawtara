"use client";

import React, { useState, useEffect } from "react";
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
  IconButton,
  Menu,
  MenuItem,
  Button,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import { useTranslations } from "next-intl";
import { useLocale } from "use-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { getBillIssuersList } from "@/lib/api";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { PermissionGuard } from "@/components/PermissionGuard";

function BillIssuersPage() {
  const t = useTranslations("app.billIssuers");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  // pagination state synced with URL (same pattern as customers page)
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || 1)
  );
  const [rowsPerPage, setRowsPerPage] = useState<number>(
    Number(searchParams.get("rowsPerPage") || 10)
  );

  // update URL when pagination changes
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("rowsPerPage", String(rowsPerPage));
    router.push(`?${params.toString()}`);
  }, [page, rowsPerPage, router]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["billIssuers", page, rowsPerPage],
    queryFn: () =>
      getBillIssuersList({
        page,
        limit: rowsPerPage,
      }),
    staleTime: 5000,
  });

  const billIssuers = data?.data?.data?.data ?? [];
  const currentPage = data?.data?.data?.current_page ?? page;
  const lastPage = data?.data?.data?.last_page ?? 0;

  // options menu state (similar to customers page)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBillIssuerId, setSelectedBillIssuerId] = useState<
    string | null
  >(null);
  const openMenu = Boolean(anchorEl);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    billIssuerId: string
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedBillIssuerId(billIssuerId);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedBillIssuerId(null);
  };

  const handleEdit = () => {
    if (!selectedBillIssuerId) return;
    router.push(`/${locale}/bill-issuers/${selectedBillIssuerId}/update`);
    handleCloseMenu();
  };

  const handleCreate = () => {
    router.push(`/${locale}/bill-issuers/create`);
  };

  // add view details handler
  const handleViewDetails = (billIssuerId: string) => {
    router.push(`/${locale}/bill-issuers/${billIssuerId}`);
  };

  // add view branches handler
  const handleViewBranches = (billIssuerId: string) => {
    router.push(`/${locale}/bill-issuers/${billIssuerId}/branches`);
  };

  // --- export logic (similar to customers page) ---
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllBillIssuers = async () => {
    const res = await getBillIssuersList({
      page: 1,
      limit: 1000000,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((b: any) => ({
      [t("id", { default: "ID" })]: b.id,
      [t("nameAr", { default: "Name (AR)" })]: b.name_ar,
      [t("nameEn", { default: "Name (EN)" })]: b.name_en,
      [t("category", { default: "Category" })]: b.category,
      [t("activityType", { default: "Activity Type" })]:
        b.activity_type?.name ?? "-",
      [t("canCreatePrePaid", {
        default: "Can create pre-paid invoices",
      })]: b.can_create_pre_paid_invoices
        ? t("yes", { default: "Yes" })
        : t("no", { default: "No" }),
      [t("authorizedEmployee", {
        default: "Authorized employee",
      })]: b.authorized_employee ?? "-",
      [t("authorizedPhone", {
        default: "Authorized phone",
      })]: b.authorized_phone ?? "-",
      [t("email", { default: "Email" })]: b.email ?? "-",
      [t("createdAt", { default: "Created At" })]: b.created_at ?? "-",
    }));

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllBillIssuers();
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
          {t("title", { default: "Bill Issuers" })}
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <ExportButtons
            data={[]}
            fileName={t("title", { default: "Bill Issuers" })}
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
          <PermissionGuard permission="bill_issuer_create" fallback={null}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddBusinessIcon />}
              onClick={handleCreate}
            >
              {t("create", { default: "Create Bill Issuer" })}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Typography color="error">
            {t("loadError", { default: "Failed to load bill issuers" })}
          </Typography>
        </Box>
      ) : (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("id", { default: "ID" })}</TableCell>
                  <TableCell>{t("nameAr", { default: "Name (AR)" })}</TableCell>
                  <TableCell>{t("nameEn", { default: "Name (EN)" })}</TableCell>
                  <TableCell>
                    {t("activityType", { default: "Activity Type" })}
                  </TableCell>
                  <TableCell>
                    {t("canCreatePrePaid", {
                      default: "Can create pre-paid invoices",
                    })}
                  </TableCell>
                  <TableCell>
                    {t("createdAt", { default: "Created At" })}
                  </TableCell>
                  <TableCell>
                    {t("category", { default: "Category" })}
                  </TableCell>
                  <TableCell>
                    {t("authorizedEmployee", {
                      default: "Authorized employee",
                    })}
                  </TableCell>
                  <TableCell>
                    {t("authorizedPhone", {
                      default: "Authorized phone",
                    })}
                  </TableCell>
                  <TableCell>{t("email", { default: "Email" })}</TableCell>
                  <TableCell>
                    {t("branches", { default: "View branches" })}
                  </TableCell>
                  <TableCell>
                    {t("details", { default: "View details" })}
                  </TableCell>
                  <TableCell>{t("options", { default: "Options" })}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {billIssuers.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.id}</TableCell>
                    <TableCell>{b.name_ar}</TableCell>
                    <TableCell>{b.name_en}</TableCell>
                    <TableCell>{b.activity_type?.name ?? "-"}</TableCell>
                    <TableCell>
                      {b.can_create_pre_paid_invoices
                        ? t("yes", { default: "Yes" })
                        : t("no", { default: "No" })}
                    </TableCell>
                    <TableCell>{b.created_at ?? "-"}</TableCell>
                    <TableCell>
                      {t(`categories.${b.category}`) as string}
                    </TableCell>
                    <TableCell>{b.authorized_employee ?? "-"}</TableCell>
                    <TableCell>{b.authorized_phone ?? "-"}</TableCell>
                    <TableCell>{b.email ?? "-"}</TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={["bill_issuer_show_branches"]}
                        fallback={null}
                      >
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => handleViewBranches(b.id)}
                        >
                          {t("viewBranches", { default: "Branches" })}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permissions={["invoice_payment_order_show"]}
                        fallback={null}
                      >
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => handleViewDetails(b.id)}
                        >
                          {t("viewDetails", { default: "View" })}
                        </Button>
                      </PermissionGuard>
                    </TableCell>
                    <TableCell>
                      <PermissionGuard
                        permission="bill_issuer_edit"
                        fallback={null}
                      >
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
                {billIssuers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={13} align="center">
                      {t("noData", { default: "No bill issuers found" })}
                    </TableCell>
                  </TableRow>
                )}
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

          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleCloseMenu}>
            <PermissionGuard permission="bill_issuer_edit" fallback={null}>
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

export default BillIssuersPage;
