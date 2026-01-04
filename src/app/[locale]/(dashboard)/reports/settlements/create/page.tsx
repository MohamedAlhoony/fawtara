"use client";
import React, { useState } from "react";
import {
  getBillIssuersList,
  getInvoicesByBillIssuer,
  createSettlement,
  getBillIssuerUsers,
} from "@/lib/api";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  Button,
  Table,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import TextField from "@mui/material/TextField";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";
import Autocomplete from "@mui/material/Autocomplete";

export default function CreateSettlementPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const locale = useLocale();
  const [selectedIssuer, setSelectedIssuer] = useState<any>(null);

  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [allMode, setAllMode] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);

  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [cashCollectionReference, setCashCollectionReference] =
    useState<string>("");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const router = useRouter();
  const t = useTranslations();

  // Fetch bill issuers
  const { data: issuersData, isLoading: loadingIssuers } = useQuery({
    queryKey: ["bill-issuers-list"],
    queryFn: () => getBillIssuersList({ all: true }),
    staleTime: 10000,
    select: (res) => res.data,
  });
  // Fix: issuers are in issuersData.data
  const issuers = issuersData?.data?.data || [];

  // Fetch invoices for selected issuer
  const {
    data: invoicesData,
    isLoading: loadingInvoices,
    refetch: refetchInvoices,
  } = useQuery({
    queryKey: [
      "issuer-invoices",
      selectedIssuer?.id,
      allMode,
      step,
      fromDate,
      toDate,
      userId,
      cashCollectionReference,
    ],
    queryFn: () =>
      selectedIssuer
        ? getInvoicesByBillIssuer({
            billIssuerId: selectedIssuer.id,
            invoice_status: "PAID",
            does_not_have_settlement: true,
            is_collected: true,
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
            user_id: userId ? Number(userId) : undefined,
            cash_collection_reference: cashCollectionReference || undefined,
            all: allMode ? true : undefined,
            limit: 1000,
            page: 1,
          })
        : Promise.resolve({ data: { data: [] } }),
    enabled: step === 2 && !!selectedIssuer,
    select: (res) => res.data,
    staleTime: 10000,
  });
  const invoices = invoicesData?.data.data || [];

  // Fetch users for selected issuer
  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["bill-issuer-users", selectedIssuer?.id],
    queryFn: () =>
      selectedIssuer
        ? getBillIssuerUsers({ billIssuerId: selectedIssuer.id })
        : Promise.resolve({ data: [] }),
    enabled: !!selectedIssuer,
    select: (res) => res.data,
  });
  const users = usersData?.data || [];

  // Create settlement mutation
  const { mutate: createSettlementMutate, isPending: submitting } = useMutation(
    {
      mutationFn: ({
        bill_issuer_id,
        invoice_payment_order_ids,
      }: {
        bill_issuer_id: string;
        invoice_payment_order_ids: string[];
      }) =>
        createSettlement({
          bill_issuer_id,
          invoice_payment_order_ids,
        }),
      onSuccess: () => {
        setDialogOpen(false);
        router.push("../settlements");
      },
    }
  );

  // Table selection logic
  const handleSelectInvoice = (id: string) => {
    setSelectedInvoiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedInvoiceIds([]);
      setSelectAll(false);
    } else {
      setSelectedInvoiceIds(invoices.map((inv: any) => inv.id));
      setSelectAll(true);
    }
    setAllMode(false);
  };

  const handleSelectAllApi = () => {
    setAllMode(true);
    setSelectAll(false);
    setSelectedInvoiceIds([]);
    refetchInvoices();
  };

  // Summary calculation
  const selectedInvoices =
    allMode && invoices.length > 0
      ? invoices
      : invoices.filter((inv: any) => selectedInvoiceIds.includes(inv.id));
  const totalAmount = selectedInvoices
    .reduce((sum: any, inv: any) => sum + parseFloat(inv.invoice_total), 0)
    .toFixed(2);
  const becomShare = selectedInvoices
    .reduce(
      (sum: any, inv: any) =>
        sum +
        (inv.installments?.[0]?.becom_commission_value
          ? parseFloat(inv.installments[0].becom_commission_value)
          : 0),
      0
    )
    .toFixed(2);
  const bankShare = selectedInvoices
    .reduce(
      (sum: any, inv: any) =>
        sum +
        (inv.installments?.[0]?.masarat_commission_value
          ? parseFloat(inv.installments[0].masarat_commission_value)
          : 0),
      0
    )
    .toFixed(2);
  const issuerShare = (
    parseFloat(totalAmount) -
    parseFloat(becomShare) -
    parseFloat(bankShare)
  ).toFixed(2);

  // Submit handler
  const handleSubmit = async () => {
    const invoiceIds = allMode
      ? invoices.map((inv: any) => inv.id)
      : selectedInvoiceIds;
    createSettlementMutate({
      bill_issuer_id: selectedIssuer.id,
      invoice_payment_order_ids: invoiceIds,
    });
  };

  // Effect: refetch invoices when filters change
  React.useEffect(() => {
    if (step === 2 && selectedIssuer) {
      refetchInvoices();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fromDate,
    toDate,
    userId,
    cashCollectionReference,
    selectedIssuer,
    step,
    allMode,
  ]);

  // Date handlers
  const handleFromDateChange = (value: Date | null) => {
    if (value) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      setFromDate(`${year}-${month}-${day}`);
    } else {
      setFromDate("");
    }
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
  };

  return (
    <div style={{ padding: 24 }}>
      <style>
        {`
          .issuer-card {
            transition: box-shadow 0.2s, transform 0.2s;
          }
          .issuer-card:hover {
            box-shadow: 0 4px 16px rgba(25, 118, 210, 0.15);
            transform: translateY(-4px) scale(1.03);
            border-color: #1976d2 !important;
          }
        `}
      </style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32,
        }}
      >
        <h2 style={{ margin: 0 }}>
          {t("app.createSettlement.title", { defaultValue: "إنشاء تسوية" })}
        </h2>
        {step === 2 && selectedIssuer && (
          <Button
            variant="outlined"
            onClick={() => {
              setStep(1);
              setSelectedIssuer(null);
              setSelectedInvoiceIds([]);
              setSelectAll(false);
              setAllMode(false);
            }}
            endIcon={<ArrowBackIcon />}
          >
            {t("app.createSettlement.backToIssuers", {
              defaultValue: "رجوع إلى قائمة منشئي الفواتير",
            })}
          </Button>
        )}
      </div>
      {step === 1 && (
        <>
          <h3>
            {t("app.createSettlement.chooseIssuer", {
              defaultValue: "اختر منشئ الفاتورة",
            })}
          </h3>
          {loadingIssuers ? (
            <CircularProgress />
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              {issuers.map((issuer: any) => (
                <Card
                  key={issuer.id}
                  className="issuer-card"
                  style={{
                    padding: 16,
                    minWidth: 220,
                    cursor: "pointer",
                    border:
                      selectedIssuer?.id === issuer.id
                        ? "2px solid #1976d2"
                        : "1px solid #eee",
                  }}
                  onClick={() => {
                    setSelectedIssuer(issuer);
                    setStep(2);
                  }}
                >
                  <div>
                    <b>{issuer.name_ar || issuer.name_en}</b>
                  </div>
                  <div>{issuer.email}</div>
                  <div>{issuer.authorized_employee}</div>
                  <div>{issuer.authorized_phone}</div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {step === 2 && selectedIssuer && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0 }}>
              {t("app.createSettlement.issuerInvoices", {
                name: selectedIssuer.name_ar || selectedIssuer.name_en,
                defaultValue: `فواتير منشئ الفاتورة: ${
                  selectedIssuer.name_ar || selectedIssuer.name_en
                }`,
              })}
            </h3>
          </div>
          {/* Filters */}
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 12,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={enGB}
            >
              <DatePicker
                label={t("app.createSettlement.fromDate", {
                  defaultValue: "من تاريخ",
                })}
                value={fromDate ? new Date(fromDate) : null}
                onChange={handleFromDateChange}
                format="dd/MM/yyyy"
                slotProps={{
                  textField: {
                    variant: "outlined",
                    size: "small",
                    sx: { minWidth: 180 },
                    InputLabelProps: { shrink: true },
                  },
                }}
              />
            </LocalizationProvider>
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={enGB}
            >
              <DatePicker
                label={t("app.createSettlement.toDate", {
                  defaultValue: "إلى تاريخ",
                })}
                value={toDate ? new Date(toDate) : null}
                onChange={handleToDateChange}
                format="dd/MM/yyyy"
                slotProps={{
                  textField: {
                    variant: "outlined",
                    size: "small",
                    sx: { minWidth: 180 },
                    InputLabelProps: { shrink: true },
                  },
                }}
              />
            </LocalizationProvider>
            <Autocomplete
              options={users}
              getOptionLabel={(option: any) =>
                option.full_name || option.name || option.email || ""
              }
              loading={loadingUsers}
              value={users.find((u: any) => u.id === userId) || null}
              onChange={(_, value) => {
                setSelectedUser(value);
                setUserId(value ? value.id : "");
              }}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("app.createSettlement.userId", {
                    defaultValue: "معرف المستخدم",
                  })}
                  variant="outlined"
                  size="small"
                  sx={{ minWidth: 200 }}
                />
              )}
              disabled={!selectedIssuer}
            />
            <TextField
              label={t("app.createSettlement.cashCollectionReference", {
                defaultValue: "مرجع التحصيل النقدي",
              })}
              value={cashCollectionReference}
              onChange={(e) => setCashCollectionReference(e.target.value)}
              variant="outlined"
              size="small"
              sx={{ minWidth: 180 }}
            />
            {(fromDate || toDate || userId || cashCollectionReference) && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setUserId("");
                  setSelectedUser(null);
                  setCashCollectionReference("");
                }}
                sx={{ height: 40 }}
              >
                {t("app.createSettlement.clearFilters", {
                  defaultValue: "مسح الفلاتر",
                })}
              </Button>
            )}
          </div>
          <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
            <Button
              variant={allMode ? "contained" : "outlined"}
              onClick={handleSelectAllApi}
              disabled={loadingInvoices}
            >
              {t("app.createSettlement.selectAllApi", {
                defaultValue: "تحديد الكل (من API)",
              })}
            </Button>
            <Button
              variant={selectAll ? "contained" : "outlined"}
              onClick={handleSelectAll}
              disabled={loadingInvoices || invoices.length === 0}
            >
              {t("app.createSettlement.selectAllDisplayed", {
                defaultValue: "تحديد الكل (المعروض)",
              })}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => {
                setSelectedInvoiceIds([]);
                setSelectAll(false);
                setAllMode(false);
              }}
              disabled={!allMode && selectedInvoiceIds.length === 0 && !allMode}
            >
              {t("app.createSettlement.clearSelection", {
                defaultValue: "مسح التحديد",
              })}
            </Button>
          </div>
          {loadingInvoices ? (
            <CircularProgress />
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>
                      {t("app.createSettlement.invoiceNumber", {
                        defaultValue: "رقم الفاتورة",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.amount", {
                        defaultValue: "المبلغ",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.paidAt", {
                        defaultValue: "تاريخ الدفع",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.becomShare", {
                        defaultValue: "حصة بكم",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.bankShare", {
                        defaultValue: "حصة المصرف",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.issuerShare", {
                        defaultValue: "حصة منشئ الفاتورة",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.user", {
                        defaultValue: "المستخدم",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.cashCollectionReference", {
                        defaultValue: "مرجع التحصيل النقدي",
                      })}
                    </TableCell>
                    <TableCell>
                      {t("app.createSettlement.viewDetails", {
                        defaultValue: "عرض التفاصيل",
                      })}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invoices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center">
                        {t("app.createSettlement.noItems", {
                          defaultValue: "لا توجد عناصر",
                        })}
                      </TableCell>
                    </TableRow>
                  ) : (
                    invoices.map((inv: any) => (
                      <TableRow key={inv.id}>
                        <TableCell>
                          {!allMode && (
                            <Checkbox
                              checked={selectedInvoiceIds.includes(inv.id)}
                              onChange={() => handleSelectInvoice(inv.id)}
                            />
                          )}
                        </TableCell>
                        <TableCell>{inv.invoice_no}</TableCell>
                        <TableCell>
                          {inv.invoice_total}{" "}
                          {t("app.createSettlement.lyd", {
                            defaultValue: "د.ل",
                          })}
                        </TableCell>
                        <TableCell>{inv.paid_at}</TableCell>
                        <TableCell>
                          {inv.installments?.[0]?.becom_commission_value ||
                            "0.00"}{" "}
                          {t("app.createSettlement.lyd", {
                            defaultValue: "د.ل",
                          })}
                        </TableCell>
                        <TableCell>
                          {inv.installments?.[0]?.masarat_commission_value ||
                            "0.00"}{" "}
                          {t("app.createSettlement.lyd", {
                            defaultValue: "د.ل",
                          })}
                        </TableCell>
                        <TableCell>
                          {(
                            parseFloat(inv.invoice_total) -
                            parseFloat(
                              inv.installments?.[0]?.becom_commission_value ||
                                "0"
                            ) -
                            parseFloat(
                              inv.installments?.[0]?.masarat_commission_value ||
                                "0"
                            )
                          ).toFixed(2)}{" "}
                          {t("app.createSettlement.lyd", {
                            defaultValue: "د.ل",
                          })}
                        </TableCell>
                        <TableCell>
                          {inv.user
                            ? inv.user.full_name ||
                              inv.user.name ||
                              inv.user.email ||
                              inv.user.id
                            : ""}
                        </TableCell>
                        <TableCell>
                          {inv.cash_collection?.reference ? (
                            <Button
                              variant="text"
                              color="primary"
                              onClick={() =>
                                router.push(
                                  `/${locale}/reports/cash-collections/${inv.cash_collection.id}`
                                )
                              }
                              sx={{
                                textTransform: "none",
                                minWidth: 0,
                                padding: 0,
                              }}
                            >
                              {inv.cash_collection.reference}
                            </Button>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="text"
                            size="small"
                            onClick={() =>
                              router.push(`/${locale}/invoices/${inv.id}`)
                            }
                          >
                            {t("app.createSettlement.view", {
                              defaultValue: "عرض",
                            })}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <div style={{ marginTop: 16 }}>
            <Button
              variant="contained"
              color="primary"
              disabled={
                (!allMode && selectedInvoiceIds.length === 0) ||
                invoices.length === 0
              }
              onClick={() => setDialogOpen(true)}
            >
              {t("app.createSettlement.settlement", {
                defaultValue: "إنشاء تسوية",
              })}
            </Button>
          </div>
        </>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>
          {t("app.createSettlement.dialogTitle", {
            defaultValue: "تأكيد إنشاء التسوية",
          })}
        </DialogTitle>
        <DialogContent>
          <div>
            منشئ الفاتورة: {selectedIssuer?.name_ar || selectedIssuer?.name_en}
          </div>
          <div>عدد الفواتير: {selectedInvoices.length}</div>
          <div>إجمالي المبلغ: {totalAmount} د.ل</div>
          <div>حصة بكم: {becomShare} د.ل</div>
          <div>حصة المصرف: {bankShare} د.ل</div>
          <div>حصة منشئ الفاتورة: {issuerShare} د.ل</div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={submitting}>
            {t("app.createSettlement.cancel", { defaultValue: "إلغاء" })}
          </Button>
          <Button
            onClick={handleSubmit}
            color="primary"
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={20} /> : null}
          >
            {t("app.createSettlement.confirm", { defaultValue: "تأكيد" })}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
