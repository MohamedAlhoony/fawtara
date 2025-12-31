"use client";
import React, { useState } from "react";
import {
  getBillIssuerUsers,
  getInvoicePaymentOrderList,
  createCashCollection,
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
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import TextField from "@mui/material/TextField";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enGB } from "date-fns/locale";

// Replace with your billIssuerId source
const BILL_ISSUER_ID = "bac767c0-47b6-459b-a42e-1473e2f47290";

export default function CreateCashCollectionPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [allMode, setAllMode] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);

  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  // Update filters and refetch on change (like customers page)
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

  const router = useRouter();

  const t = useTranslations();

  // Fetch users
  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["bill-issuer-users", BILL_ISSUER_ID],
    queryFn: () => getBillIssuerUsers({ billIssuerId: BILL_ISSUER_ID }),
    staleTime: 10000,
    select: (res) => res.data,
  });
  const users = usersData?.data || [];

  // Fetch invoices for selected user
  const {
    data: invoicesData,
    isLoading: loadingInvoices,
    refetch: refetchInvoices,
  } = useQuery({
    queryKey: [
      "invoice-payment-orders",
      selectedUser?.id,
      allMode,
      step,
      fromDate,
      toDate,
    ],
    queryFn: () =>
      selectedUser
        ? getInvoicePaymentOrderList({
            invoice_status: "PAID",
            does_not_have_settlement: true,
            user_id: selectedUser.id,
            is_collected: false,
            all: allMode ? true : undefined,
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
          })
        : Promise.resolve({ data: { data: [] } }),
    enabled: step === 2 && !!selectedUser,
    select: (res) => res.data,
    staleTime: 10000,
  });
  const invoices = invoicesData?.data?.data || [];

  // Create cash collection mutation
  const { mutate: createCashCollectionMutate, isPending: submitting } =
    useMutation({
      mutationFn: ({
        collected_from_user_id,
        invoice_payment_order_ids,
      }: {
        collected_from_user_id: number;
        invoice_payment_order_ids: string[];
      }) =>
        createCashCollection({
          collected_from_user_id,
          invoice_payment_order_ids,
        }),
      onSuccess: () => {
        setDialogOpen(false);
        router.push("../cash-collections");
      },
      onSettled: () => {
        // Optionally handle after mutation
      },
    });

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
    createCashCollectionMutate({
      collected_from_user_id: selectedUser.id,
      invoice_payment_order_ids: invoiceIds,
    });
  };

  // Effect: refetch invoices when filters change (like customers page)
  React.useEffect(() => {
    if (step === 2 && selectedUser) {
      refetchInvoices();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDate, toDate, selectedUser, step, allMode]);

  return (
    <div style={{ padding: 24 }}>
      <style>
        {`
          .user-card {
            transition: box-shadow 0.2s, transform 0.2s;
          }
          .user-card:hover {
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
        <h2 style={{ margin: 0 }}>{t("app.createCashCollection.title")}</h2>
        {step === 2 && selectedUser && (
          <Button
            variant="outlined"
            onClick={() => {
              setStep(1);
              setSelectedUser(null);
              setSelectedInvoiceIds([]);
              setSelectAll(false);
              setAllMode(false);
            }}
            endIcon={<ArrowBackIcon />}
          >
            {t("app.createCashCollection.backToUsers")}
          </Button>
        )}
      </div>
      {step === 1 && (
        <>
          <h3>{t("app.createCashCollection.chooseUser")}</h3>
          {loadingUsers ? (
            <CircularProgress />
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              {users.map((user: any) => (
                <Card
                  key={user.id}
                  className="user-card"
                  style={{
                    padding: 16,
                    minWidth: 220,
                    cursor: "pointer",
                    border:
                      selectedUser?.id === user.id
                        ? "2px solid #1976d2"
                        : "1px solid #eee",
                  }}
                  onClick={() => {
                    setSelectedUser(user);
                    setStep(2);
                  }}
                >
                  <div>
                    <b>{user.full_name}</b>
                  </div>
                  <div>{user.name}</div>
                  <div>{user.phone}</div>
                  <div>{user.email}</div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {step === 2 && selectedUser && (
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
              {t("app.createCashCollection.userInvoices", {
                name: selectedUser.full_name,
              })}
            </h3>
          </div>
          {/* Date filters (auto apply, like customers page) */}
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 12,
              alignItems: "center",
            }}
          >
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={enGB}
            >
              <DatePicker
                label={t("app.createCashCollection.fromDate", {
                  defaultValue: "From Date",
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
                label={t("app.createCashCollection.toDate", {
                  defaultValue: "To Date",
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
            {(fromDate || toDate) && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                }}
                sx={{ height: 40 }}
              >
                {t("app.createCashCollection.clearFilters", {
                  defaultValue: "Clear Filters",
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
              {t("app.createCashCollection.selectAllApi")}
            </Button>
            <Button
              variant={selectAll ? "contained" : "outlined"}
              onClick={handleSelectAll}
              disabled={loadingInvoices || invoices.length === 0}
            >
              {t("app.createCashCollection.selectAllDisplayed")}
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
              {t("app.createCashCollection.clearSelection")}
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
                      {t("app.createCashCollection.invoiceNumber")}
                    </TableCell>
                    <TableCell>
                      {t("app.createCashCollection.amount")}
                    </TableCell>
                    <TableCell>
                      {t("app.createCashCollection.paidAt")}
                    </TableCell>
                    <TableCell>
                      {t("app.createCashCollection.becomShare")}
                    </TableCell>
                    <TableCell>
                      {t("app.createCashCollection.bankShare")}
                    </TableCell>
                    <TableCell>
                      {t("app.createCashCollection.issuerShare")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invoices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        {t("app.createCashCollection.noItems", {
                          defaultValue: "There are no items",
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
                          {t("app.createCashCollection.lyd")}
                        </TableCell>
                        <TableCell>{inv.paid_at}</TableCell>
                        <TableCell>
                          {inv.installments?.[0]?.becom_commission_value ||
                            "0.00"}{" "}
                          {t("app.createCashCollection.lyd")}
                        </TableCell>
                        <TableCell>
                          {inv.installments?.[0]?.masarat_commission_value ||
                            "0.00"}{" "}
                          {t("app.createCashCollection.lyd")}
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
                          {t("app.createCashCollection.lyd")}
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
              {t("app.createCashCollection.cashCollection")}
            </Button>
          </div>
        </>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>{t("app.createCashCollection.dialogTitle")}</DialogTitle>
        <DialogContent>
          <div>
            {t("app.createCashCollection.dialogUser")}: {selectedUser?.name}
          </div>
          <div>
            {t("app.createCashCollection.dialogInvoiceCount")}:{" "}
            {selectedInvoices.length}
          </div>
          <div>
            {t("app.createCashCollection.dialogTotalAmount")}: {totalAmount}{" "}
            {t("app.createCashCollection.lyd")}
          </div>
          <div>
            {t("app.createCashCollection.dialogBecomShare")}: {becomShare}{" "}
            {t("app.createCashCollection.lyd")}
          </div>
          <div>
            {t("app.createCashCollection.dialogBankShare")}: {bankShare}{" "}
            {t("app.createCashCollection.lyd")}
          </div>
          <div>
            {t("app.createCashCollection.dialogIssuerShare")}: {issuerShare}{" "}
            {t("app.createCashCollection.lyd")}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={submitting}>
            {t("app.createCashCollection.cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            color="primary"
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={20} /> : null}
          >
            {submitting
              ? t("app.createCashCollection.confirm")
              : t("app.createCashCollection.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
