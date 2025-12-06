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
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { checkMeter, getAllPackages, generateGecolToken } from "@/lib/api";
import { useRouter } from "next/navigation";

type PackageItem = {
  packageName: string;
  packageAmount: number;
  addedFee: number;
  customerCost: number;
  percentageOfAddedFee: number;
};

export default function GenerateTokenPage() {
  const t = useTranslations("app.generateGecolToken");
  const locale = useLocale();
  const router = useRouter();

  // Step state
  const [step, setStep] = React.useState<1 | 2 | 3>(1);

  // Form state
  const [meterNumber, setMeterNumber] = React.useState("");
  const [selectedPackage, setSelectedPackage] =
    React.useState<PackageItem | null>(null);
  const [paymentMethodIdentifier, setPaymentMethodIdentifier] =
    React.useState("LIBYANA_CASH");
  const [phoneNumber, setPhoneNumber] = React.useState("");

  // UI state
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [resultCode, setResultCode] = React.useState<string | null>(null);
  const [resultStatus, setResultStatus] = React.useState<string | null>(null);
  const [successDialogOpen, setSuccessDialogOpen] = React.useState(false);

  // Step 1: check meter
  const checkMeterMutation = useMutation({
    mutationFn: async () => {
      const res = await checkMeter({ meterNumber });
      return res?.data;
    },
    onSuccess: (data) => {
      const isOk =
        data?.data?.isSuccessResultStatus === true &&
        String(data?.data?.response || "")
          .toLowerCase()
          .includes("meter exist");
      if (isOk) {
        setStep(2);
      }
    },
  });

  // Step 2: fetch packages
  const {
    data: packagesRes,
    isFetching: packagesLoading,
    refetch: refetchPackages,
  } = useQuery({
    queryKey: ["gecolPackages"],
    queryFn: async () => {
      const res = await getAllPackages();
      return res?.data;
    },
    enabled: false, // trigger after meter check
    staleTime: 60_000,
  });
  const packages: PackageItem[] = packagesRes?.data?.response || [];

  React.useEffect(() => {
    if (step === 2) refetchPackages();
  }, [step, refetchPackages]);

  // Step 3: confirm and generate
  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!selectedPackage) throw new Error("No package selected");
      const res = await generateGecolToken({
        meterNumber,
        packageName: selectedPackage.packageName,
        phoneNumber,
        // bankName, accountId, payment method default via api.ts consts
        paymentMethodIdentifier,
      } as any);
      return res?.data;
    },
    onSuccess: (data) => {
      const code = data?.data?.code || "";
      setResultCode(code);
      setResultStatus(t("pending"));
      setConfirmOpen(false);
      setSuccessDialogOpen(true);
    },
  });

  const handleProceedToPackages = async () => {
    await checkMeterMutation.mutateAsync();
  };

  const handleOpenConfirm = () => {
    setConfirmOpen(true);
  };

  const handleConfirmGenerate = async () => {
    await generateMutation.mutateAsync();
  };

  const resetFlow = () => {
    setStep(1);
    setSelectedPackage(null);
    setPaymentMethodIdentifier("LIBYANA_CASH");
    setPhoneNumber("");
    setResultCode(null);
    setResultStatus(null);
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
          {t("title", { default: "Generate GECOL Token" })}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => router.back()}>
            {t("back", { default: "Back" })}
          </Button>
        </Box>
      </Toolbar>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t("step", { default: "Step" })} {step}
        </Typography>

        {step === 1 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label={t("meterNumber", { default: "Meter Number" })}
                value={meterNumber}
                onChange={(e) => setMeterNumber(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleProceedToPackages}
                disabled={!meterNumber || checkMeterMutation.isPending}
              >
                {checkMeterMutation.isPending ? (
                  <CircularProgress size={18} />
                ) : (
                  t("checkMeter", { default: "Check Meter" })
                )}
              </Button>
            </Grid>
            {checkMeterMutation.isError && (
              <Grid size={{ xs: 12 }}>
                <Typography color="error">
                  {t("checkMeterError", { default: "Failed to verify meter." })}
                </Typography>
              </Grid>
            )}
          </Grid>
        )}

        {step === 2 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle1">
                {t("selectPackage", { default: "Select Package" })}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label={t("package", { default: "Package" })}
                value={selectedPackage?.packageName ?? ""}
                onChange={(e) => {
                  const pkg =
                    packages.find((p) => p.packageName === e.target.value) ||
                    null;
                  setSelectedPackage(pkg);
                }}
              >
                {packages.map((p) => (
                  <MenuItem key={p.packageName} value={p.packageName}>
                    {p.packageAmount}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              {packagesLoading ? (
                <CircularProgress />
              ) : selectedPackage ? (
                <Box sx={{ mt: 1 }}>
                  <Typography>
                    {t("packageAmount", { default: "Package Amount" })}:{" "}
                    {selectedPackage.packageAmount}
                  </Typography>
                  <Typography>
                    {t("addedFee", { default: "Added Fee" })}:{" "}
                    {selectedPackage.addedFee}
                  </Typography>
                  <Typography>
                    {t("customerCost", { default: "Customer Cost" })}:{" "}
                    {selectedPackage.customerCost}
                  </Typography>
                </Box>
              ) : (
                <Typography color="text.secondary">
                  {t("pickPackageHint", {
                    default: "Please select a package to continue.",
                  })}
                </Typography>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="contained"
                disabled={!selectedPackage}
                onClick={() => setStep(3)}
              >
                {t("continue", { default: "Continue" })}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button fullWidth variant="outlined" onClick={resetFlow}>
                {t("reset", { default: "Reset" })}
              </Button>
            </Grid>
          </Grid>
        )}

        {step === 3 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle1">
                {t("review", { default: "Review & Submit" })}
              </Typography>
              <Typography>
                {t("meterNumber", { default: "Meter Number" })}: {meterNumber}
              </Typography>
              {selectedPackage && (
                <>
                  <Typography>
                    {t("package", { default: "Package" })}:{" "}
                    {(selectedPackage.packageName || "").replace(/^pkg_/, "")}
                  </Typography>
                  <Typography>
                    {t("customerCost", { default: "Customer Cost" })}:{" "}
                    {selectedPackage.customerCost}
                  </Typography>
                </>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label={t("paymentMethod", { default: "Payment Method" })}
                fullWidth
                value={paymentMethodIdentifier}
                onChange={(e) => setPaymentMethodIdentifier(e.target.value)}
              >
                <MenuItem value="LIBYANA_CASH">
                  {t("libyanaCash", { default: "Libyana Cash" })}
                </MenuItem>
                {/* ...existing code...add more methods if available */}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                placeholder="091XXXXXXXX / 092XXXXXXXX / 093XXXXXXXX / 094XXXXXXXX"
                label={t("phoneNumber", { default: "Phone Number" })}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleOpenConfirm}
                disabled={
                  !selectedPackage || !phoneNumber || generateMutation.isPending
                }
              >
                {t("submit", { default: "Submit" })}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button fullWidth variant="outlined" onClick={() => setStep(2)}>
                {t("backToPackages", { default: "Back to Packages" })}
              </Button>
            </Grid>
            {generateMutation.isError && (
              <Grid size={{ xs: 12 }}>
                <Typography color="error">
                  {t("generateError", { default: "Failed to generate token." })}
                </Typography>
              </Grid>
            )}
          </Grid>
        )}
      </Paper>

      {/* {resultCode && (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6">
            {t("result", { default: "Result" })}
          </Typography>
          <Typography>
            {t("status", { default: "Status" })}: {resultStatus || "-"}
          </Typography>
          <Typography>
            {t("code", { default: "Code" })}: {resultCode}
          </Typography>
          <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
            <Button
              variant="contained"
              onClick={() => router.push("/gecol/invoices")}
            >
              {t("goToInvoices", { default: "Go to Invoices" })}
            </Button>
            <Button variant="outlined" onClick={resetFlow}>
              {t("newGeneration", { default: "New Generation" })}
            </Button>
          </Box>
        </Paper>
      )} */}

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        fullWidth
      >
        <DialogTitle>
          {t("confirmTitle", { default: "Confirm Generation" })}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t("meterNumber", { default: "Meter Number" })}: {meterNumber}
          </Typography>
          {selectedPackage && (
            <>
              <Typography>
                {t("package", { default: "Package" })}:{" "}
                {(selectedPackage.packageName || "").replace(/^pkg_/, "")}
              </Typography>
              <Typography>
                {t("customerCost", { default: "Customer Cost" })}:{" "}
                {selectedPackage.customerCost}
              </Typography>
            </>
          )}
          <Typography>
            {t("phoneNumber", { default: "Phone Number" })}: {phoneNumber}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} variant="outlined">
            {t("cancel", { default: "Cancel" })}
          </Button>
          <Button
            onClick={handleConfirmGenerate}
            variant="contained"
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? (
              <CircularProgress size={18} />
            ) : (
              t("confirm", { default: "Confirm" })
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={successDialogOpen}
        onClose={() => {
          setSuccessDialogOpen(false);
          router.push("/gecol/invoices");
        }}
        fullWidth
      >
        <DialogTitle>{t("result", { default: "Result" })}</DialogTitle>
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
                color: "common.white",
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
              {t("tokenGenerated", { default: "Token generated" })}
            </Typography>
          </Box>
          <Typography>
            {t("status", { default: "Status" })}: {resultStatus || "pending"}
          </Typography>
          <Typography>
            {t("code", { default: "Code" })}: {resultCode || "-"}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            onClick={() => {
              setSuccessDialogOpen(false);
              router.push("/gecol/invoices");
            }}
          >
            {t("close", { default: "Close" })}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
