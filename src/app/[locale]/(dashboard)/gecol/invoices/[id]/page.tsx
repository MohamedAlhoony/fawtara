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
      const sts1token = inv?.metadata?.CreditVendTx?.STS1Token || "";

      let serviceCharge = `0 ${currencyLabel}`;
      let meterFee = `0 ${currencyLabel}`;
      let historicalFee = 0;
      let otherFee = `0 ${currencyLabel}`;
      let creditVentAmount = `0 ${currencyLabel}`;

      if (inv?.metadata?.CreditVendTx?.Amout) {
        creditVentAmount = `${inv.metadata?.CreditVendTx.Amout} ${currencyLabel}`;
      }
      if (inv?.metadata?.RecoveryTx?.Amout) {
        otherFee = `${inv.metadata?.RecoveryTx.Amout} ${currencyLabel}`;
      }
      if (Array.isArray(inv?.metadata?.ServiceChrgTx)) {
        inv.metadata.ServiceChrgTx.forEach((charge: any) => {
          if (charge.AccDesc == "chargefee") {
            serviceCharge = `${charge.Amout} ${currencyLabel}`;
          } else if (
            charge.AccDesc == "resident fee" ||
            String(charge.AccDesc || "").includes("C&I")
          ) {
            meterFee = `${charge.Amout} ${currencyLabel}`;
          } else if (String(charge.AccDesc || "").includes("historical")) {
            historicalFee += parseFloat(charge.Amout);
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
    { label: t("invoiceTotal"), value: invoice.invoice_total ?? dash },
    {
      label: t("package"),
      value:
        (invoice.gecol_token_info?.package_name || "").replace(/^pkg_/, "") ||
        dash,
    },
    {
      label: t("serviceCharge"),
      value:
        invoice.metadata?.ServiceChrgTx?.[0]?.Amout ??
        (invoice.metadata?.ServiceChrgTx?.length
          ? invoice.metadata?.ServiceChrgTx?.map((c: any) => c.Amout).join(", ")
          : dash),
    },
    { label: t("tenderAmount"), value: invoice.metadata?.TenderAmount ?? dash },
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

  // Details Data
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
      value: invoice.metadata?.CreditVendTx?.STS1Token || dash,
    },

    { label: t("respDateTime"), value: invoice.metadata?.RespDateTime ?? dash },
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
          <PermissionGuard permission="gecol_invoices_access" fallback={null}>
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
