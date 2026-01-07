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
  Button,
  Toolbar,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/utils/helpers";
import { getBillPaymentOrderById } from "@/lib/api";
import PDFDialog from "@/components/PDFDialog/PDFDialog";
import jsPDF from "jspdf";
import { PermissionGuard } from "@/components/PermissionGuard";

const BillDetailsPage = () => {
  const { id }: { id: string } = useParams();
  const t = useTranslations("app.billDetails");
  const locale = useLocale();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["billPaymentOrderDetails", id],
    queryFn: () => getBillPaymentOrderById({ billPaymentOrderId: id }),
  });

  const invoice = data?.data?.data;

  const [printOpen, setPrintOpen] = React.useState(false);
  const [printing, setPrinting] = React.useState(false);
  const handlePrint = () => {
    setPrinting(true);
    try {
      setPrintOpen(true);
    } finally {
      setPrinting(false);
    }
  };

  const renderPDF = React.useCallback(
    (doc: jsPDF, inv: any) => {
      const isRTL = locale?.startsWith("ar");
      const currencyLabel = isRTL ? "دينار" : "LYD";
      const pageWidth = 210;
      const pageHeight = 297;
      const marginX = 10;
      const align = isRTL ? "right" : "left";
      const startX = isRTL ? pageWidth - marginX : marginX;

      const khalesLogo = new Image();
      khalesLogo.src = "/images/khales.png";
      doc.addImage(khalesLogo, "PNG", pageWidth - 70, 10, 50, 18);

      const FOOTER_HEIGHT = 130;
      const FOOTER_WIDTH = 205;
      const footerX = (pageWidth - FOOTER_WIDTH) / 2;
      const footerImg = new Image();
      footerImg.src = "/images/khales-footer.png";
      doc.addImage(
        footerImg,
        "PNG",
        footerX,
        pageHeight - FOOTER_HEIGHT,
        FOOTER_WIDTH,
        FOOTER_HEIGHT
      );

      const centerX = pageWidth / 2;
      const titleText = isRTL
        ? "فاتورة شحن عداد الكهرباء"
        : "Electric Meter Top-up Invoice";
      const todayStr = formatDate(new Date(), locale);
      const invoiceLabel = isRTL ? "رقم الفاتورة" : "Invoice No";
      const dateLabel = isRTL ? "التاريخ" : "Date";

      doc.setTextColor(30, 30, 30);
      doc.setFontSize(11);
      doc.text(`${invoiceLabel}: ${inv?.invoice_no ?? "-"}`, centerX, 12, {
        align: "center",
      });
      doc.text(`${dateLabel}: ${todayStr}`, centerX, 18, { align: "center" });
      doc.setFontSize(18);
      doc.text(titleText, centerX, 28, { align: "center" });

      let meterNumber = inv?.gecol_token_info?.meter_number || "";

      const pkg = inv?.gecol_token_info?.package_name || "";
      const packageName = pkg.startsWith("pkg_")
        ? pkg.replace("pkg_", "")
        : pkg;

      // ---------- normalize metadata shape (camelCase + old PascalCase fallback) ----------
      const meta = inv?.metadata || {};
      const creditVendTx = meta.creditVendTx || meta.CreditVendTx || {};
      const recoveryTx = meta.recoveryTx || meta.RecoveryTx || null;
      const serviceChrgTxArr = meta.serviceChrgTx || meta.ServiceChrgTx || [];

      const sts1token = creditVendTx.stS1Token || creditVendTx.STS1Token || "";

      let serviceCharge = `0 ${currencyLabel}`;
      let meterFee = `0 ${currencyLabel}`;
      let historicalFee = 0;
      let otherFee = `0 ${currencyLabel}`;
      let creditVentAmount = `0 ${currencyLabel}`;
      let creditAmount = `0 ${currencyLabel}`;

      const cvAmount = creditVendTx.amout || creditVendTx.Amout;
      if (cvAmount) {
        creditVentAmount = `${cvAmount} ${currencyLabel}`;
        creditAmount = `${cvAmount} ${currencyLabel}`;
      }

      const recAmount = recoveryTx?.amout || recoveryTx?.Amout;
      if (recAmount) {
        otherFee = `${recAmount} ${currencyLabel}`;
      }

      if (Array.isArray(serviceChrgTxArr)) {
        serviceChrgTxArr.forEach((charge: any) => {
          const accDesc = charge.accDesc || charge.AccDesc || "";
          const amt = charge.amout || charge.Amout || "0";
          if (accDesc === "chargefee") {
            serviceCharge = `${amt} ${currencyLabel}`;
          } else if (
            accDesc === "resident fee" ||
            String(accDesc || "").includes("C&I")
          ) {
            meterFee = `${amt} ${currencyLabel}`;
          } else if (String(accDesc || "").includes("historical")) {
            historicalFee += parseFloat(amt);
          }
        });
      }

      const historicalFeeStr = `${historicalFee || 0} ${currencyLabel}`;

      let y = 48;
      doc.setFontSize(12);
      doc.setTextColor(30, 30, 30);
      const drawRow = (label: string, value: string) => {
        doc.text(`${label}: ${value}`, startX, y, { align });
        y += 6;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.4);
        doc.line(marginX, y, pageWidth - marginX, y);
        y += 5;
      };

      drawRow(
        isRTL ? "الجهة" : "Bill Issuer",
        (isRTL ? inv?.bill_issuer?.name_ar : inv?.bill_issuer?.name_en) ||
          inv?.bill_issuer_id ||
          "-"
      );
      drawRow(
        isRTL ? "تم الشحن من قبل" : "Charged By",
        inv?.user?.full_name || inv?.user?.name || "-"
      );
      drawRow(isRTL ? "رقم العداد" : "Meter Number", meterNumber || "-");
      drawRow(
        isRTL ? "قيمة الباقة" : "Package",
        packageName ? `${packageName} ${currencyLabel}` : "-"
      );
      drawRow(
        isRTL ? "إجمالي الفاتورة" : "Invoice Total",
        `${inv?.invoice_total ?? "0"} ${currencyLabel}`
      );
      drawRow(isRTL ? "أجرة العداد" : "Meter Fee", meterFee);
      drawRow(isRTL ? "رسوم المعاملة" : "Service Charge", serviceCharge);
      drawRow(isRTL ? "مديونية سابقة" : "Historical Fee", historicalFeeStr);
      drawRow(isRTL ? "رسوم أخرى" : "Other Fee", otherFee);
      drawRow(
        isRTL ? "صافي قيمة الشحن" : "Credit Vend Amount",
        creditVentAmount
      );
      // new explicit creditAmount row
      drawRow(isRTL ? "رمز الشحن" : "STS1 Token", sts1token || "-");
    },
    [locale]
  );

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error || !invoice) {
    return (
      <div>{t("loadError", { default: "Failed to load bill details." })}</div>
    );
  }

  const dash = "-";
  // Customer Data
  const customerRows = [
    { label: t("customerId"), value: invoice.customer_id ?? dash },
    { label: t("subCustomerId"), value: invoice.sub_customer_id ?? dash },
    { label: t("customerName"), value: invoice.customer?.name ?? dash },
    { label: t("customerPhoneNumber"), value: invoice.customer?.phone ?? dash },
  ];

  // ===================== normalize metadata for table sections =====================
  const meta = invoice.metadata || {};
  const creditVendTxTable = meta.creditVendTx || meta.CreditVendTx || {};
  const serviceChrgTxTable = meta.serviceChrgTx || meta.ServiceChrgTx || [];
  const respDateTimeTable = meta.respDateTime || meta.RespDateTime || dash;
  const tenderAmountTable = meta.tenderAmount || meta.TenderAmount || dash;

  const creditAmountTable =
    creditVendTxTable.amout || creditVendTxTable.Amout || dash;

  const serviceChargeValueTable = Array.isArray(serviceChrgTxTable)
    ? serviceChrgTxTable
        .map((c: any) => c.amout || c.Amout)
        .filter(Boolean)
        .join(", ") || dash
    : dash;

  // Invoice Data (use t for shared labels)
  const paymentMethodName = invoice.installments?.length
    ? invoice.installments[0]?.payment_method?.name
    : undefined;

  const invoiceRows = [
    { label: t("invoiceNo"), value: invoice.invoice_no || dash },
    {
      label: t("createdAt"),
      value: formatDate(invoice.created_at, locale) || dash,
    },
    {
      label: t("package"),
      value:
        (invoice.gecol_token_info?.package_name || "").replace(/^pkg_/, "") ||
        dash,
    },
    { label: t("invoiceTotal"), value: invoice.invoice_total ?? dash },
    {
      label: t("creditAmount", { default: "قيمة الشحن" }),
      value: creditAmountTable,
    },
    {
      label: t("serviceCharge"),
      value: serviceChargeValueTable,
    },
    {
      label: t("tenderAmount"),
      value: tenderAmountTable,
    },
    {
      label: t("status"),
      value: (
        <Chip
          label={t(`statusLabels.${invoice.invoice_status}`)}
          color={
            invoice.invoice_status === "PAID"
              ? "success"
              : invoice.invoice_status === "NEW"
              ? "default"
              : "primary"
          }
          size="small"
        />
      ),
    },
    { label: t("paymentMethod"), value: paymentMethodName || dash },
    {
      label: t("gecolTokenInfo"),
      value: invoice.gecol_token_info?.code || dash,
    },
    {
      label: t("phoneNumber"),
      value: invoice.gecol_token_info?.phone_number || dash,
    },
    {
      label: t("user"),
      value:
        invoice.user?.full_name ||
        invoice.user?.name ||
        invoice.user_id ||
        dash,
    },
  ];

  // Details Data (already de-duplicated)
  const detailsRows = [
    {
      label: t("meterNumber"),
      value:
        invoice.gecol_token_info?.meter_number ||
        invoice.metadata?.CreditVendTx?.MeterDetail?.MeterNumber ||
        dash,
    },
    {
      label: t("sts1Token"),
      value:
        meta.creditVendTx?.stS1Token || meta.CreditVendTx?.STS1Token || dash,
    },
  ];

  const sections = [
    // { id: "customer", title: t("section_customerData"), rows: customerRows },
    { id: "invoice", title: t("section_invoiceData"), rows: invoiceRows },
    { id: "details", title: t("section_detailsData"), rows: detailsRows },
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
          {t("title")}{" "}
          {invoice?.bill_issuer
            ? `- ${
                locale?.startsWith("ar")
                  ? invoice.bill_issuer?.name_ar || invoice.bill_issuer?.name_en
                  : invoice.bill_issuer?.name_en || invoice.bill_issuer?.name_ar
              }`
            : ""}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
          <PermissionGuard
            permission="invoice_payment_order_show"
            fallback={null}
          >
            <Button
              variant="contained"
              onClick={handlePrint}
              disabled={printing}
            >
              {printing ? <CircularProgress size={16} /> : t("print")}
            </Button>
          </PermissionGuard>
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
                  <TableCell>{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ))}

      <PDFDialog
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        data={invoice}
        fileName={t("printFileName", { default: "Invoice Receipt" })}
        renderPDF={(doc) => renderPDF(doc, invoice)}
        loading={printing}
      />
    </Box>
  );
};

export default BillDetailsPage;
