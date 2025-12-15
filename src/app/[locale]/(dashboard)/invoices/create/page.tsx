"use client";

import React from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Typography,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Toolbar,
  Autocomplete,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import {
  createWithOnlyOneInstallment,
  getCustomers,
  getCustomerSubCustomers,
  sendPaymentLink,
  payBill_initTransaction,
  createSubCustomer,
  getBillIssuerBranches,
  getProfile,
} from "@/lib/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type CreateInvoiceFormValues = {
  payment_status: boolean; // true = paid(1), false = unpaid(0)
  invoice_total: number;
  customer_id: number | "";
  branch_id: number | "";
  sub_customer_id: number | "";
  photo: File | null;
};

type CustomerItem = {
  id: number;
  name: string;
};

type SubCustomerItem = {
  id: number;
  name: string;
};

type BranchItem = {
  id: number;
  name: string;
};

type CreateSubCustomerFormValues = {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
};

export default function CreateInvoicePage() {
  const t = useTranslations("app.createInvoice");
  const locale = useLocale();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateInvoiceFormValues>({
    defaultValues: {
      payment_status: false,
      invoice_total: 0,
      customer_id: "",
      branch_id: "",
      sub_customer_id: "",
      photo: null,
    },
  });

  const selectedCustomerId = watch("customer_id");

  // get current profile to know bill_issuer_id
  const { data: profileRes } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await getProfile();
      return res?.data;
    },
  });
  const billIssuerId: string | undefined = profileRes?.data?.bill_issuer_id;

  // Customers list
  const { data: customersRes, isFetching: customersLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await getCustomers({ page: 1, limit: 100 });
      return res?.data.data;
    },
  });
  const customers: CustomerItem[] = customersRes?.data ?? [];

  // Branches list (by bill issuer)
  const { data: branchesRes, isFetching: branchesLoading } = useQuery({
    queryKey: ["branches", billIssuerId],
    queryFn: async () => {
      if (!billIssuerId) return { data: [] };
      const res = await getBillIssuerBranches({ billIssuerId });
      // response shape: { code, data: BranchItem[], message }
      return res?.data;
    },
    enabled: !!billIssuerId,
  });
  const branches: BranchItem[] = branchesRes?.data ?? [];

  // Sub customers list for selected customer
  const {
    data: subCustomersRes,
    isFetching: subCustomersLoading,
    refetch: refetchSubCustomers,
  } = useQuery({
    queryKey: ["subCustomers", selectedCustomerId],
    queryFn: async () => {
      if (!selectedCustomerId) return { data: [] };
      const res = await getCustomerSubCustomers({
        id: String(selectedCustomerId),
      });
      return res?.data;
    },
    enabled: !!selectedCustomerId,
  });
  const subCustomers: SubCustomerItem[] = subCustomersRes?.data ?? [];

  const [successDialogOpen, setSuccessDialogOpen] = React.useState(false);
  const [createdInvoice, setCreatedInvoice] = React.useState<any | null>(null);

  const [addSubCustomerOpen, setAddSubCustomerOpen] = React.useState(false);

  // Local state for inline create sub customer dialog
  const {
    control: subCustomerControl,
    handleSubmit: handleSubCustomerSubmit,
    reset: resetSubCustomerForm,
    formState: { errors: subCustomerErrors },
  } = useForm<CreateSubCustomerFormValues>({
    defaultValues: {
      name: "",
      bank_account: "",
      phone: "",
      whatsapp_no: "",
      email: "",
    },
  });

  const createSubCustomerMutation = useMutation({
    mutationFn: async (payload: CreateSubCustomerFormValues) => {
      if (!selectedCustomerId) throw new Error("No customer selected");
      const stripLibyaCode = (value: string) =>
        value?.startsWith("+218") ? value.slice(4) : value;

      const res = await createSubCustomer({
        name: payload.name,
        bank_account: payload.bank_account,
        phone: stripLibyaCode(payload.phone),
        whatsapp_no: stripLibyaCode(payload.whatsapp_no || ""),
        email: payload.email || "",
        customer_id: Number(selectedCustomerId),
      });
      return res?.data;
    },
    onSuccess: async (data) => {
      const newSub = data?.data;
      await refetchSubCustomers();
      if (newSub?.id) {
        setValue("sub_customer_id", Number(newSub.id));
      }
      setAddSubCustomerOpen(false);
      resetSubCustomerForm();
    },
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (payload: CreateInvoiceFormValues) => {
      const formData = {
        payment_status: payload.payment_status ? 1 : 0,
        invoice_total: Number(payload.invoice_total),
        customer_id: Number(payload.customer_id),
        branch_id: Number(payload.branch_id),
        sub_customer_id:
          payload.sub_customer_id !== ""
            ? Number(payload.sub_customer_id)
            : undefined,
        photo: payload.photo || undefined,
      };
      const res = await createWithOnlyOneInstallment(formData as any);
      return res?.data;
    },
    onSuccess: (data) => {
      setCreatedInvoice(data);
      setSuccessDialogOpen(true);
    },
  });

  const payNowMutation = useMutation({
    mutationFn: async () => {
      if (!createdInvoice?.data) throw new Error("No invoice data");
      const inv = createdInvoice.data;

      // Very basic mapping – adjust as needed when you know exact bank info fields.
      const amount = Number(inv.invoice_total);
      const billNumber = inv.invoice_no;
      const transactionReference = inv.id;

      const res = await payBill_initTransaction({
        customerBankName: "becom", // placeholder
        MerchantBankName: "becom", // placeholder
        merchantIban: "IBAN_PLACEHOLDER", // placeholder
        amount,
        billNumber,
        transactionReference,
      });
      return res?.data;
    },
    onSuccess: () => {
      router.push(`/${locale}/invoices`);
    },
  });

  const sendPaymentLinkMutation = useMutation({
    mutationFn: async () => {
      if (!createdInvoice?.data?.id) throw new Error("No invoice id");
      const invoiceId = createdInvoice.data.id;
      const res = await sendPaymentLink({ invoiceId });
      return res?.data;
    },
    onSuccess: () => {
      router.push(`/${locale}/invoices`);
    },
  });

  const onSubmit = (values: CreateInvoiceFormValues) => {
    createInvoiceMutation.mutate(values);
  };

  const handleFileChange = (fileList: FileList | null) => {
    const file = fileList?.[0] ?? null;
    // accept only PDFs
    if (file && file.type !== "application/pdf") {
      // reset field if invalid
      setValue("photo", null);
      return;
    }
    setValue("photo", file);
  };

  const handleOpenAddSubCustomer = () => {
    if (!selectedCustomerId) return;
    setAddSubCustomerOpen(true);
  };

  const onCreateSubCustomerSubmit = (values: CreateSubCustomerFormValues) => {
    createSubCustomerMutation.mutate(values);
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
          {t("title", { default: "Create Invoice" })}
        </Typography>
        {/* <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box> */}
      </Toolbar>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Grid container spacing={2}>
            {/* Payment status as dropdown Yes/No */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="payment_status"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    fullWidth
                    label={t("paymentStatus", { default: "Paid?" })}
                    value={field.value ? "yes" : "no"}
                    onChange={(e) => field.onChange(e.target.value === "yes")}
                  >
                    <MenuItem value="no">
                      {t("paymentStatusNo", { default: "No" })}
                    </MenuItem>
                    <MenuItem value="yes">
                      {t("paymentStatusYes", { default: "Yes" })}
                    </MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Invoice total (unchanged) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="invoice_total"
                control={control}
                rules={{
                  required: t("messages.invoiceTotalIsRequired", {
                    default: "Invoice total is required",
                  }) as string,
                  min: {
                    value: 0.01,
                    message: t("messages.invoiceTotalMin", {
                      default: "Amount must be greater than 0",
                    }),
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t("invoiceTotal", { default: "Invoice Total" })}
                    fullWidth
                    error={!!errors.invoice_total}
                    helperText={errors.invoice_total?.message}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                )}
              />
            </Grid>

            {/* Customer Autocomplete */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="customer_id"
                control={control}
                rules={{
                  required: t("messages.customerIsRequired", {
                    default: "Customer is required",
                  }) as string,
                }}
                render={({ field }) => {
                  const value =
                    customers.find((c) => c.id === Number(field.value)) || null;
                  return (
                    <Autocomplete<CustomerItem>
                      options={customers}
                      loading={customersLoading}
                      getOptionKey={(option: any) => option.id} // ensure id is used as key
                      getOptionLabel={(option) => option.name ?? ""}
                      value={value}
                      onChange={(_, newValue) => {
                        const id = newValue ? newValue.id : "";
                        field.onChange(id);
                        // reset sub customer when customer changes
                        setValue("sub_customer_id", "");
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={t("customer", { default: "Customer" })}
                          error={!!errors.customer_id}
                          helperText={errors.customer_id?.message}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {customersLoading ? (
                                  <CircularProgress color="inherit" size={18} />
                                ) : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                      noOptionsText={t("noCustomers", {
                        default: "No customers found",
                      })}
                    />
                  );
                }}
              />
            </Grid>

            {/* Branch Autocomplete (replaces number TextField) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="branch_id"
                control={control}
                rules={{
                  required: t("messages.branchIsRequired", {
                    default: "Branch is required",
                  }) as string,
                }}
                render={({ field }) => {
                  const value =
                    branches.find((b) => b.id === Number(field.value)) || null;
                  return (
                    <Autocomplete<BranchItem>
                      options={branches}
                      getOptionKey={(option: any) => option.id} // ensure id is used as key
                      loading={branchesLoading}
                      getOptionLabel={(option) => option.name ?? ""}
                      // MUI v5 has no getOptionKey; rely on isOptionEqualToValue
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
                      value={value}
                      onChange={(_, newValue) => {
                        const id = newValue ? newValue.id : "";
                        field.onChange(id);
                      }}
                      disabled={!billIssuerId}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={t("branch", { default: "Branch" })}
                          error={!!errors.branch_id}
                          helperText={
                            errors.branch_id?.message ||
                            (!billIssuerId
                              ? t("selectCustomerFirst", {
                                  default: "Bill issuer not loaded yet",
                                })
                              : "")
                          }
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {branchesLoading ? (
                                  <CircularProgress color="inherit" size={18} />
                                ) : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                      noOptionsText={t("noBranches", {
                        default: "No branches found",
                      })}
                    />
                  );
                }}
              />
            </Grid>

            {/* Sub Customer Autocomplete + Add button */}
            <Grid size={{ xs: 12, sm: 8 }}>
              <Controller
                name="sub_customer_id"
                control={control}
                render={({ field }) => {
                  const value =
                    subCustomers.find((sc) => sc.id === Number(field.value)) ||
                    null;
                  return (
                    <Autocomplete<SubCustomerItem>
                      options={subCustomers}
                      loading={subCustomersLoading}
                      getOptionKey={(option: any) => option.id} // ensure id is used as key
                      getOptionLabel={(option) => option.name ?? ""}
                      value={value}
                      onChange={(_, newValue) => {
                        const id = newValue ? newValue.id : "";
                        field.onChange(id);
                      }}
                      disabled={!selectedCustomerId}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={t("subCustomer", {
                            default: "Sub Customer",
                          })}
                          error={!!errors.sub_customer_id}
                          helperText={
                            errors.sub_customer_id?.message ||
                            (!selectedCustomerId
                              ? t("selectCustomerFirst", {
                                  default: "Select a customer first",
                                })
                              : "")
                          }
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {subCustomersLoading ? (
                                  <CircularProgress color="inherit" size={18} />
                                ) : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                      noOptionsText={
                        selectedCustomerId
                          ? t("noSubCustomers", {
                              default: "No sub customers found",
                            })
                          : t("selectCustomerFirst", {
                              default: "Select a customer first",
                            })
                      }
                    />
                  );
                }}
              />
            </Grid>

            <Grid
              size={{ xs: 12, sm: 4 }}
              sx={{ display: "flex", alignItems: "center" }}
            >
              <Button
                fullWidth
                variant="outlined"
                onClick={handleOpenAddSubCustomer}
                disabled={!selectedCustomerId}
              >
                {t("addNewSubCustomer", {
                  default: "Add new sub customer",
                })}
              </Button>
            </Grid>

            {/* Photo (PDF only) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="photo"
                control={control}
                render={() => (
                  <TextField
                    type="file"
                    variant="outlined"
                    label={t("photo", { default: "Invoice PDF (optional)" })}
                    fullWidth
                    InputLabelProps={{
                      shrink: true, // keep label visible above "Choose file"
                    }}
                    inputProps={{ accept: "application/pdf" }}
                    onChange={(e) =>
                      handleFileChange(
                        (e.target as HTMLInputElement).files as FileList | null
                      )
                    }
                  />
                )}
              />
            </Grid>
          </Grid>

          <Box mt={2} display="flex" gap={2}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={createInvoiceMutation.isPending}
            >
              {createInvoiceMutation.isPending ? (
                <CircularProgress size={18} />
              ) : (
                t("createButton", { default: "Create" })
              )}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => router.back()}
            >
              {t("cancel", { default: "Cancel" })}
            </Button>
          </Box>

          {createInvoiceMutation.isError && (
            <Typography color="error" mt={1}>
              {t("createError", { default: "Failed to create invoice." })}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Success dialog */}
      <Dialog
        open={successDialogOpen}
        onClose={() => setSuccessDialogOpen(false)}
        fullWidth
      >
        <DialogTitle>
          {t("successTitle", { default: "Invoice Created" })}
        </DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              mb: 2,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                bgcolor: "success.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                fontSize: 24,
              }}
            >
              ✓
            </Box>
            <Typography variant="h6">
              {t("successMessage", { default: "Invoice created successfully" })}
            </Typography>
          </Box>
          {createdInvoice?.data && (
            <>
              <Typography>
                {t("invoiceNo", { default: "Invoice No" })}:{" "}
                {createdInvoice.data.invoice_no}
              </Typography>
              <Typography>
                {t("invoiceTotal", { default: "Invoice Total" })}:{" "}
                {createdInvoice.data.invoice_total}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant="outlined"
            onClick={() => {
              setSuccessDialogOpen(false);
              router.push(`/${locale}/invoices`);
            }}
          >
            {t("close", { default: "Close" })}
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => sendPaymentLinkMutation.mutate()}
            disabled={sendPaymentLinkMutation.isPending}
          >
            {sendPaymentLinkMutation.isPending ? (
              <CircularProgress size={18} />
            ) : (
              t("sendPaymentLink", { default: "Send payment link" })
            )}
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => payNowMutation.mutate()}
            disabled={payNowMutation.isPending}
          >
            {payNowMutation.isPending ? (
              <CircularProgress size={18} />
            ) : (
              t("payNow", { default: "Pay now" })
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Sub Customer dialog (inline, same as create sub customer page) */}
      <Dialog
        open={addSubCustomerOpen}
        onClose={() => {
          setAddSubCustomerOpen(false);
          resetSubCustomerForm();
        }}
        fullWidth
      >
        <DialogTitle>
          {t("addNewSubCustomer", { default: "Add new sub customer" })}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubCustomerSubmit(onCreateSubCustomerSubmit)}
            sx={{ mt: 1 }}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name="name"
                  control={subCustomerControl}
                  rules={{
                    required: t(
                      "createSubCustomer.messages.nameIsRequired"
                    ) as string,
                    minLength: {
                      value: 10, // was 3
                      message: t(
                        "createSubCustomer.messages.nameMinLength"
                      ) as string,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createSubCustomer.name")}
                      fullWidth
                      error={!!subCustomerErrors.name}
                      helperText={subCustomerErrors.name?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name="bank_account"
                  control={subCustomerControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createSubCustomer.bankAccount")}
                      fullWidth
                      error={!!subCustomerErrors.bank_account}
                      helperText={subCustomerErrors.bank_account?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name="phone"
                  control={subCustomerControl}
                  rules={{
                    pattern: {
                      value: phoneRegex,
                      message: t(
                        "createSubCustomer.messages.invalidPhone"
                      ) as string,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createSubCustomer.phone")}
                      fullWidth
                      error={!!subCustomerErrors.phone}
                      helperText={subCustomerErrors.phone?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name="whatsapp_no"
                  control={subCustomerControl}
                  rules={{
                    pattern: {
                      value: phoneRegex,
                      message: t(
                        "createSubCustomer.messages.invalidPhone"
                      ) as string,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createSubCustomer.whatsapp")}
                      fullWidth
                      error={!!subCustomerErrors.whatsapp_no}
                      helperText={subCustomerErrors.whatsapp_no?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name="email"
                  control={subCustomerControl}
                  rules={{
                    pattern: {
                      value: emailRegex,
                      message: t(
                        "createSubCustomer.messages.invalidEmail"
                      ) as string,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createSubCustomer.email")}
                      fullWidth
                      error={!!subCustomerErrors.email}
                      helperText={subCustomerErrors.email?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            {createSubCustomerMutation.isError && (
              <Typography color="error" mt={1}>
                {t("createSubCustomerError", {
                  default: "Failed to create sub customer.",
                })}
              </Typography>
            )}

            <Box mt={2} display="flex" gap={2} justifyContent="flex-end">
              <Button
                variant="outlined"
                onClick={() => {
                  setAddSubCustomerOpen(false);
                  resetSubCustomerForm();
                }}
              >
                {t("cancel", { default: "Cancel" })}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={createSubCustomerMutation.isPending}
              >
                {createSubCustomerMutation.isPending ? (
                  <CircularProgress size={18} />
                ) : (
                  t("createSubCustomer.createButton")
                )}
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
