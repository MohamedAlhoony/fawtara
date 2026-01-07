"use client";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Pagination,
  Autocomplete,
  Toolbar,
  Button,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";
import { useTranslations } from "next-intl";
import { useUser } from "@/lib/providers/UserProvider";
import {
  getInvoicesByBillIssuer,
  getUsersByBillIssuer,
  InvoiceStatus,
  getInvoiciesBySts1token,
  getBillIssuerById,
  getBillPaymentOrderById, // added
} from "@/lib/api";
import { LibyanaBillIssuerId } from "@/lib/const";
import { useSearchParams, useRouter } from "next/navigation";
import ExportButtons from "@/components/exportButtons/ExportButtons";
import { useLocale } from "use-intl";
import { formatDate } from "@/utils/helpers";
import PDFDialog from "@/components/PDFDialog/PDFDialog";
import jsPDF from "jspdf";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import { PermissionGuard } from "@/components/PermissionGuard";

function Page() {
  const t = useTranslations("app.bills");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();

  const billIssuerId = LibyanaBillIssuerId;

  // Initialize filters from URL
  const [page, setPage] = useState(Number(searchParams.get("page") || 0));
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("rowsPerPage") || 10)
  );
  const [fromDate, setFromDate] = useState<string>(
    searchParams.get("fromDate") || ""
  );
  const [toDate, setToDate] = useState<string>(
    searchParams.get("toDate") || ""
  );
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus | undefined>(
    (searchParams.get("invoiceStatus") as InvoiceStatus) || undefined
  );
  const [selectedUser, setSelectedUser] = useState<{
    id: number;
    full_name?: string;
    email?: string;
  } | null>(
    searchParams.get("userId")
      ? { id: Number(searchParams.get("userId")) }
      : null
  );
  // STS1 token filter from URL
  const [sts1Token, setSts1Token] = useState<string>(
    searchParams.get("sts1token") || ""
  );
  // Debounced token state
  const [debouncedSts1Token, setDebouncedSts1Token] =
    useState<string>(sts1Token);

  // Print state
  const [printOpen, setPrintOpen] = useState(false);
  const [printInvoice, setPrintInvoice] = useState<any | null>(null);
  const [printingId, setPrintingId] = useState<string | null>(null);

  // Debounce effect for sts1Token
  useEffect(() => {
    const handle = setTimeout(
      () => setDebouncedSts1Token(sts1Token.trim()),
      500
    );
    return () => clearTimeout(handle);
  }, [sts1Token]);

  // Update URL when filters change (only sts1token when present)
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSts1Token) {
      params.set("sts1token", debouncedSts1Token);
      router.push(`?${params.toString()}`);
      return;
    }
    params.set("page", page.toString());
    params.set("rowsPerPage", rowsPerPage.toString());
    if (invoiceStatus) params.set("invoiceStatus", invoiceStatus);
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    if (selectedUser?.id) params.set("userId", String(selectedUser.id));
    router.push(`?${params.toString()}`);
  }, [
    page,
    rowsPerPage,
    invoiceStatus,
    fromDate,
    toDate,
    selectedUser,
    router,
    debouncedSts1Token,
  ]);

  // Clear filters button (resets state and URL, including token)
  const handleClearFilters = () => {
    setInvoiceStatus(undefined);
    setFromDate("");
    setToDate("");
    setSelectedUser(null);
    setPage(0);
    setSts1Token("");
    const params = new URLSearchParams();
    params.set("page", "0");
    params.set("rowsPerPage", rowsPerPage.toString());
    router.push(`?${params.toString()}`);
  };

  const handleFromDateChange = (value: Date | null) => {
    if (value) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      setFromDate(`${year}-${month}-${day}`);
    } else {
      setFromDate("");
    }
    setPage(0);
  };

  const handleToDateChange = (value: Date | null) => {
    if (value) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      setToDate(`${year}-${month}-${day}`);
    } else {
      setToDate("");
    }
    setPage(0);
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      "bills",
      billIssuerId,
      page,
      rowsPerPage,
      invoiceStatus,
      selectedUser?.id,
      fromDate,
      toDate,
      debouncedSts1Token, // use debounced token
    ],
    queryFn: () => {
      if (debouncedSts1Token) {
        return getInvoiciesBySts1token({ sts1token: debouncedSts1Token });
      }
      return getInvoicesByBillIssuer({
        billIssuerId: billIssuerId as string,
        page: page + 1,
        limit: rowsPerPage,
        invoice_status: invoiceStatus,
        user_id: selectedUser?.id,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      });
    },
    enabled: !!billIssuerId || !!debouncedSts1Token,
    staleTime: 5000,
  });

  const { data: usersRes, isLoading: usersLoading } = useQuery({
    queryKey: ["billIssuerUsers", billIssuerId],
    queryFn: () =>
      getUsersByBillIssuer({ billIssuerId: billIssuerId as string }),
    enabled: !!billIssuerId,
    staleTime: 60_000,
  });

  const usersOptions =
    usersRes?.data?.data?.map((u: any) => ({
      id: u.id,
      label: u.full_name || u.name || u.email,
      full_name: u.full_name,
      email: u.email,
    })) ?? [];

  // Ensure Autocomplete shows selected value
  const selectedUserOption = selectedUser
    ? usersOptions.find((o: any) => o.id === selectedUser.id) || {
        id: selectedUser.id,
        label:
          selectedUser.full_name ||
          selectedUser.email ||
          String(selectedUser.id),
      }
    : null;

  // Print handler
  const handlePrint = async (id: string) => {
    try {
      setPrintingId(id);
      const res = await getBillPaymentOrderById({ billPaymentOrderId: id });
      const invoice = res?.data?.data;
      setPrintInvoice(invoice);
      setPrintOpen(true);
    } finally {
      setPrintingId(null);
    }
  };

  // Render PDF for invoice - updated header and data start Y
  const renderPDF = React.useCallback(
    (doc: jsPDF, invoice: any, userObj: any) => {
      const isRTL = locale?.startsWith("ar");
      const currencyLabel = isRTL ? "دينار" : "LYD";
      const pageWidth = 210;
      const pageHeight = 297;
      const marginX = 10;
      const align = isRTL ? "right" : "left";
      const startX = isRTL ? pageWidth - marginX : marginX;

      // Draw A4 template as background (same as add balance page)
      const templateImg = new Image();
      //   templateImg.src = "/images/receipt-out
      //   doc.addImage(templateImg, "PNG", 0, 0, pageWidth, pageHeight);

      // Add Khales logo (top area)
      const khalesLogo = new Image();
      // Replace with the actual path in public folder
      khalesLogo.src = "/images/khales.png";
      doc.addImage(khalesLogo, "PNG", pageWidth - 70, 10, 50, 18);

      // Footer image: decreased width and centered
      const FOOTER_HEIGHT = 130; // keep your increased height
      const FOOTER_WIDTH = 205; // decreased from full pageWidth (210)
      const footerX = (pageWidth - FOOTER_WIDTH) / 2;

      const footerImg = new Image();
      // Replace with the actual path in public folder
      footerImg.src = "/images/khales-footer.png";
      doc.addImage(
        footerImg,
        "PNG",
        footerX,
        pageHeight - FOOTER_HEIGHT,
        FOOTER_WIDTH,
        FOOTER_HEIGHT
      );

      // Centered header: invoice no + date (top), then title
      const centerX = pageWidth / 2;
      const titleText = isRTL
        ? "فاتورة شحن عداد الكهرباء"
        : "Electric Meter Top-up Invoice";
      const todayStr = formatDate(new Date(), locale);
      const invoiceLabel = isRTL ? "رقم الفاتورة" : "Invoice No";
      const dateLabel = isRTL ? "التاريخ" : "Date";

      doc.setTextColor(30, 30, 30);
      doc.setFontSize(11);
      doc.text(`${invoiceLabel}: ${invoice?.invoice_no ?? "-"}`, centerX, 12, {
        align: "center",
      });
      doc.text(`${dateLabel}: ${todayStr}`, centerX, 18, { align: "center" });

      doc.setFontSize(18);
      doc.text(titleText, centerX, 28, { align: "center" });

      // Compute fields from metadata as requested
      let meterNumber = "";
      let packageName = "";
      let creditVentAmount = `0 ${currencyLabel}`;
      let serviceCharge = `0 ${currencyLabel}`;
      let sts1token = "";
      let meterFee = `0 ${currencyLabel}`;
      let historicalFee = 0;
      let otherFee = `0 ${currencyLabel}`;

      if (invoice?.metadata?.CreditVendTx?.STS1Token) {
        sts1token = invoice.metadata?.CreditVendTx?.STS1Token;
      }
      if (invoice?.gecol_token_info) {
        meterNumber = invoice.gecol_token_info?.meter_number || "";
        const pkg = invoice.gecol_token_info.package_name || "";
        packageName = pkg.startsWith("pkg_") ? pkg.replace("pkg_", "") : pkg;
      }
      if (invoice?.metadata?.CreditVendTx?.Amout) {
        creditVentAmount = `${invoice.metadata?.CreditVendTx.Amout} ${currencyLabel}`;
      }
      if (invoice?.metadata?.RecoveryTx?.Amout) {
        otherFee = `${invoice.metadata?.RecoveryTx.Amout} ${currencyLabel}`;
      }
      if (invoice?.metadata?.ServiceChrgTx?.length) {
        invoice.metadata?.ServiceChrgTx.forEach((charge: any) => {
          if (charge.AccDesc == "chargefee") {
            serviceCharge = `${charge.Amout} ${currencyLabel}`;
          } else if (
            charge.AccDesc == "resident fee" ||
            charge.AccDesc == "C&I"
          ) {
            meterFee = `${charge.Amout} ${currencyLabel}`;
          } else if (String(charge.AccDesc || "").includes("historical")) {
            historicalFee += parseFloat(charge.Amout);
          }
        });
      }
      const historicalFeeStr = `${historicalFee || 0} ${currencyLabel}`;

      // Bring data even more up
      let y = 48; // was 62

      // Title kept hidden; keep spacing tight
      doc.setFontSize(16); // smaller title if used (was 20)
      doc.setTextColor(40, 40, 40);
      // doc.text(isRTL ? "إيصال دفع" : "Payment Receipt", startX, y, { align });
      y += 6; // tighter spacing (was 10)

      // Data rows - smaller font and tighter line spacing
      doc.setFontSize(12); // was 15
      doc.setTextColor(30, 30, 30);
      const drawRow = (label: string, value: string) => {
        doc.text(`${label}: ${value}`, startX, y, { align });
        y += 6; // was 8
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.4); // thinner line (was 0.5)
        doc.line(marginX, y, pageWidth - marginX, y);
        y += 5; // was 7
      };
      drawRow(
        isRTL ? "تم الشحن من قبل" : "Charged By",
        invoice?.user?.full_name || invoice?.user?.name || "-"
      );
      drawRow(isRTL ? "رقم العداد" : "Meter Number", meterNumber || "-");
      drawRow(
        isRTL ? "قيمة الباقة" : "Package",
        packageName ? `${packageName} ${currencyLabel}` : "-"
      );
      drawRow(
        isRTL ? "تكلفة الخدمة" : "Invoice Total",
        `${invoice?.invoice_total ?? "0"} ${currencyLabel}`
      );
      drawRow(isRTL ? "أجرة العداد" : "Meter Fee", meterFee);
      drawRow(isRTL ? "رسوم المعاملة" : "Service Charge", serviceCharge);
      drawRow(isRTL ? "مديونية سابقة" : "Historical Fee", historicalFeeStr);
      drawRow(isRTL ? "رسوم أخرى" : "Other Fee", otherFee);
      drawRow(
        isRTL ? "صافي قيمة الشحن" : "Credit Vend Amount",
        creditVentAmount
      );
      drawRow(isRTL ? "رمز الشحن" : "STS1 Token", sts1token || "-");
    },
    [locale]
  );

  const invoices = debouncedSts1Token
    ? data?.data?.data ?? []
    : data?.data?.data?.data ?? [];
  const currentPage = debouncedSts1Token
    ? 1
    : data?.data?.data?.current_page ?? 1;
  const lastPage = debouncedSts1Token ? 1 : data?.data?.data?.last_page ?? 0;

  // Export functionality respects token search
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const fetchAllInvoices = async () => {
    if (debouncedSts1Token) {
      const res = await getInvoiciesBySts1token({
        sts1token: debouncedSts1Token,
      });
      return res?.data?.data ?? [];
    }
    const res = await getInvoicesByBillIssuer({
      billIssuerId: billIssuerId as string,
      page: 1,
      limit: 1000000,
      invoice_status: invoiceStatus,
      user_id: selectedUser?.id,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      all: true,
    });
    return res?.data?.data?.data ?? [];
  };

  const getExportData = (items: any[]) =>
    items.map((inv: any) => {
      const inst = inv.installments?.[0] || null;
      return {
        [t("id")]: inv.id,
        [t("invoiceNo")]: inv.invoice_no,
        [t("status")]: statusLabel(inv.invoice_status),
        [t("billIssuer")]:
          inv.bill_issuer?.name_ar ||
          inv.bill_issuer?.name_en ||
          inv.bill_issuer_id,
        [t("invoiceTotal")]: inv.invoice_total,
        [t("paymentMethod")]: inst?.payment_method?.name ?? "-",
        [t("commissionType")]: inst?.commission_type ?? "-",
        [t("commissionValue")]: inst?.commission_value ?? "-",
        [t("becomCommissionType")]: inst?.becom_commission_type ?? "-",
        [t("becomCommissionValue")]: inst?.becom_commission_value ?? "-",
        [t("bankCommissionType")]: inst?.masarat_commission_type ?? "-",
        [t("bankCommissionValue")]: inst?.masarat_commission_value ?? "-",
        [t("isPrepaid")]: inv.is_prepaid ? t("yes") : t("no"),
        [t("sts1Token")]: inv.metadata?.CreditVendTx?.STS1Token ?? "-",
        [t("user")]: inv.user?.full_name || inv.user?.name || inv.user_id,
        [t("gecolTokenInfoCreatedAt")]: inv.gecol_token_info?.created_at ?? "-",
      };
    });

  const handleExport = async (type: "excel" | "pdf") => {
    if (type === "excel") setLoadingExcel(true);
    if (type === "pdf") setLoadingPDF(true);
    try {
      const items = await fetchAllInvoices();
      return getExportData(items);
    } finally {
      if (type === "excel") setLoadingExcel(false);
      if (type === "pdf") setLoadingPDF(false);
    }
  };

  // Fetch bill issuer details for title
  const { data: billIssuerRes } = useQuery({
    queryKey: ["billIssuer", billIssuerId],
    queryFn: () => getBillIssuerById({ billIssuerId: billIssuerId as string }),
    enabled: !!billIssuerId,
    staleTime: 60_000,
  });
  const billIssuer = billIssuerRes?.data?.data;
  const issuerName = locale?.startsWith("ar")
    ? billIssuer?.name_ar || billIssuer?.name_en
    : billIssuer?.name_en || billIssuer?.name_ar;

  // Localized status labels
  const statusLabel = (status?: string) => {
    if (!status) return t("all");
    // Keys expected under app.bills.statusLabels.*
    // e.g., statusLabels.NEW, statusLabels.ACTIVE, statusLabels.PAID, statusLabels.REJECTED, statusLabels.PAYMENT_PENDING
    return t(`statusLabels.${status}`);
  };
  const STATUS_OPTIONS: InvoiceStatus[] = [
    "NEW",
    "ACTIVE",
    "PAID",
    "REJECTED",
    "PAYMENT_PENDING",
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
        <Typography variant="h5" mb={2} gutterBottom>
          {t("title")} {issuerName ? `- ${issuerName}` : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            onClick={handleClearFilters}
            variant="outlined"
            color="secondary"
          >
            {t("clearFilters") || "Clear Filters"}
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
          <PermissionGuard permission="gecol_invoices_create" fallback={null}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => router.push(`/${locale}/gecol/invoices/create`)}
            >
              {t("newInvoice", { default: "New Invoice" })}
            </Button>
          </PermissionGuard>
        </Box>
      </Toolbar>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {/* STS1 token input. When typing, clear other filters and reset page */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("sts1Token")}
            variant="outlined"
            fullWidth
            value={sts1Token}
            onChange={(e) => {
              const v = e.target.value;
              setSts1Token(v);
              if (v.trim()) {
                // clear other filters when token is used
                setInvoiceStatus(undefined);
                setFromDate("");
                setToDate("");
                setSelectedUser(null);
                setPage(0);
              }
            }}
          />
        </Grid>

        {/* Keep existing filters. They are ignored when sts1Token is present */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            label={t("invoiceStatus")}
            variant="outlined"
            select
            fullWidth
            value={invoiceStatus ?? ""}
            onChange={(e) =>
              setInvoiceStatus(
                (e.target.value || undefined) as InvoiceStatus | undefined
              )
            }
            disabled={!!sts1Token}
          >
            <MenuItem value="">{t("all")}</MenuItem>
            {STATUS_OPTIONS.map((s) => (
              <MenuItem key={s} value={s}>
                {statusLabel(s)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={enGB}
          >
            <DatePicker
              label={t("fromDate")}
              value={fromDate ? new Date(fromDate) : null}
              onChange={handleFromDateChange}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  variant: "outlined",
                  fullWidth: true,
                  InputLabelProps: { shrink: true },
                },
              }}
              disabled={!!sts1Token}
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={enGB}
          >
            <DatePicker
              label={t("toDate")}
              value={toDate ? new Date(toDate) : null}
              onChange={handleToDateChange}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  variant: "outlined",
                  fullWidth: true,
                  InputLabelProps: { shrink: true },
                },
              }}
              disabled={!!sts1Token}
            />
          </LocalizationProvider>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            options={usersOptions}
            loading={usersLoading}
            value={selectedUserOption}
            getOptionKey={(option: any) => option.id} // ensure id is used as key
            onChange={(_, value) => (
              setSelectedUser(
                value
                  ? ({
                      id: value.id,
                      full_name: value.full_name,
                      email: value.email,
                    } as any)
                  : null
              ),
              setPage(0)
            )}
            getOptionLabel={(option: any) => option?.label ?? ""}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("user")}
                variant="outlined"
                fullWidth
              />
            )}
            disabled={!!sts1Token}
          />
        </Grid>
      </Grid>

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
          label={t("rowsPerPage") || "Rows per page"}
          value={rowsPerPage}
          onChange={(e) => {
            const value = Number(e.target.value) || 10;
            setRowsPerPage(value);
            setPage(0);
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
          <Typography color="error">{t("loadError")}</Typography>
        </Box>
      ) : (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("id")}</TableCell>
                  <TableCell>{t("invoiceNo")}</TableCell>
                  <TableCell>{t("status")}</TableCell>
                  <TableCell>{t("billIssuer")}</TableCell>
                  <TableCell>{t("package")}</TableCell>
                  <TableCell>{t("invoiceTotal")}</TableCell>
                  <TableCell>{t("paymentMethod")}</TableCell>
                  <TableCell>{t("commissionType")}</TableCell>
                  <TableCell>{t("commissionValue")}</TableCell>
                  <TableCell>{t("becomCommissionType")}</TableCell>
                  <TableCell>{t("becomCommissionValue")}</TableCell>
                  <TableCell>{t("bankCommissionType")}</TableCell>
                  <TableCell>{t("bankCommissionValue")}</TableCell>
                  <TableCell>{t("isPrepaid")}</TableCell>
                  <TableCell>{t("meterNumber")}</TableCell>
                  <TableCell>{t("sts1Token")}</TableCell>
                  <TableCell>{t("user")}</TableCell>
                  <TableCell>{t("gecolTokenInfoCreatedAt")}</TableCell>
                  <TableCell>{t("details") || "View Details"}</TableCell>
                  <TableCell>{t("print") || "Print"}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((inv: any) => {
                  const installment = inv.installments?.[0] || null;
                  const paymentMethod = installment?.payment_method;
                  const sts1Token =
                    inv.metadata?.CreditVendTx?.STS1Token ?? null;
                  const bankCommissionType =
                    installment?.masarat_commission_type ?? null;
                  const bankCommissionValue =
                    installment?.masarat_commission_value ?? null;

                  return (
                    <TableRow key={inv.id}>
                      <TableCell>{inv.id}</TableCell>
                      <TableCell>{inv.invoice_no}</TableCell>
                      <TableCell>
                        <Chip
                          label={statusLabel(inv.invoice_status)}
                          color={
                            inv.invoice_status === "PAID"
                              ? "success"
                              : inv.invoice_status === "NEW"
                              ? "default"
                              : "primary"
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {inv.bill_issuer?.name_ar ||
                          inv.bill_issuer?.name_en ||
                          inv.bill_issuer_id}
                      </TableCell>
                      <TableCell>
                        {inv.gecol_token_info?.package_name
                          ? inv.gecol_token_info.package_name.startsWith("pkg_")
                            ? inv.gecol_token_info.package_name.replace(
                                "pkg_",
                                ""
                              )
                            : inv.gecol_token_info.package_name
                          : "-"}
                      </TableCell>
                      <TableCell>{inv.invoice_total}</TableCell>
                      <TableCell>{paymentMethod?.name || "-"}</TableCell>
                      <TableCell>
                        {installment?.commission_type === "FIXED"
                          ? t(`commission_Type.${installment?.commission_type}`)
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>
                        {installment?.commission_value ?? "-"}
                      </TableCell>
                      <TableCell>
                        {installment?.becom_commission_type === "FIXED"
                          ? t(
                              `commission_Type.${installment?.becom_commission_type}`
                            )
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>
                        {installment?.becom_commission_value ?? "-"}
                      </TableCell>
                      <TableCell>
                        {bankCommissionType === "FIXED"
                          ? t(`commission_Type.${bankCommissionType}`)
                          : t(`commission_Type.PERCENTAGE`)}
                      </TableCell>
                      <TableCell>{bankCommissionValue ?? "-"}</TableCell>
                      <TableCell>
                        {inv.is_prepaid ? t("yes") : t("no")}
                      </TableCell>
                      <TableCell>
                        {inv.gecol_token_info?.meter_number || "-"}
                      </TableCell>
                      <TableCell>
                        {sts1Token && inv.gecol_token_info?.id ? (
                          <Link
                            href={`/gecol/tokenInfos/${inv.gecol_token_info.id}`}
                          >
                            {sts1Token}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        {inv.user?.full_name || inv.user?.name || inv.user_id}
                      </TableCell>
                      <TableCell>
                        {formatDate(inv.gecol_token_info?.created_at, locale) ??
                          "-"}
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permission="gecol_invoices_access"
                          fallback={null}
                        >
                          <Button
                            size="small"
                            variant="text"
                            onClick={() =>
                              router.push(`/gecol/invoices/${inv.id}`)
                            }
                          >
                            {t("viewDetails") || "View Details"}
                          </Button>
                        </PermissionGuard>
                      </TableCell>
                      <TableCell>
                        <PermissionGuard
                          permission="gecol_invoices_access"
                          fallback={null}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handlePrint(inv.id)}
                            disabled={printingId === inv.id}
                          >
                            {printingId === inv.id ? (
                              <CircularProgress size={16} />
                            ) : (
                              t("print") || "Print"
                            )}
                          </Button>
                        </PermissionGuard>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          {!debouncedSts1Token && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
              <Pagination
                count={lastPage || 0}
                page={currentPage || 1}
                onChange={(_, value) => setPage(value - 1)}
                color="primary"
              />
            </Box>
          )}
        </Box>
      )}

      <PDFDialog
        open={printOpen && !!printInvoice}
        onClose={() => {
          setPrintOpen(false);
          setPrintInvoice(null);
        }}
        data={printInvoice}
        fileName="Invoice Receipt"
        renderPDF={renderPDF}
        loading={!!printingId}
      />
    </Box>
  );
}

// Also translate statuses in export data
export default Page;
