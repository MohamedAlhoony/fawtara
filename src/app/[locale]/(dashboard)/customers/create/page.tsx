"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { sendOtpToCreateCustomer, verifyOtpToCreateCustomer } from "@/lib/api";
import {
  Box,
  TextField,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";
import { FrontendPermissions } from "@/lib/constants/permissions";
import {
  emailRegex,
  phoneRegex,
  nationalNoRegex,
  passportRegex,
} from "@/utils/helpers";

type CreateCustomerFormValues = {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
  national_number: string;
  passport_number: string;
  profile_number: string;
};

function CreateCustomerPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [pendingPayload, setPendingPayload] =
    useState<CreateCustomerFormValues | null>(null);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateCustomerFormValues>({
    defaultValues: {
      name: "",
      bank_account: "",
      phone: "",
      whatsapp_no: "",
      email: "",
      national_number: "",
      passport_number: "",
      profile_number: "",
    },
  });

  const sendOtpMutation = useMutation({
    mutationFn: (payload: CreateCustomerFormValues) =>
      sendOtpToCreateCustomer(payload),
    onSuccess: (res) => {
      if (res?.data?.code === 200) {
        setOtpDialogOpen(true);
      }
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: (payload: CreateCustomerFormValues & { otp: string }) =>
      verifyOtpToCreateCustomer(payload),
    onSuccess: (res) => {
      if (res?.data?.code === 201) {
        router.push(`/${locale}/customers`);
      }
    },
  });

  const onSubmit = (data: CreateCustomerFormValues) => {
    setPendingPayload(data);
    sendOtpMutation.mutate(data);
  };

  const handleVerifyOtp = () => {
    if (!pendingPayload) return;
    verifyOtpMutation.mutate({
      ...pendingPayload,
      otp,
    });
  };

  const handleCancel = () => {
    router.push(`/${locale}/customers`);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        mx: "auto",
        mt: 2,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Typography variant="h5" mb={2}>
        {t("createCustomer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("createCustomer.messages.nameIsRequired"),
              minLength: {
                value: 10,
                message: t("createCustomer.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.name")}
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>

        {/* Bank Account - optional */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="bank_account"
            control={control}
            rules={
              {
                // optional
              }
            }
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.bankAccount")}
                fullWidth
                error={!!errors.bank_account}
                helperText={errors.bank_account?.message}
              />
            )}
          />
        </Grid>

        {/* Phone - required */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="phone"
            control={control}
            rules={{
              required: t("createCustomer.messages.phoneIsRequired"),
              pattern: {
                value: phoneRegex,
                message: t("createCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                placeholder="91XXXXXXX"
                label={t("createCustomer.phone")}
                fullWidth
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            )}
          />
        </Grid>

        {/* WhatsApp - optional */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="whatsapp_no"
            control={control}
            rules={{
              // optional
              pattern: {
                value: phoneRegex,
                message: t("createCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                placeholder="91XXXXXXX"
                {...field}
                label={t("createCustomer.whatsapp")}
                fullWidth
                error={!!errors.whatsapp_no}
                helperText={errors.whatsapp_no?.message}
              />
            )}
          />
        </Grid>

        {/* Email - optional */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="email"
            control={control}
            rules={{
              // optional
              pattern: {
                value: emailRegex,
                message: t("createCustomer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.email")}
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />
        </Grid>

        {/* National Number - required */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="national_number"
            control={control}
            rules={{
              required: t("createCustomer.messages.nationalNumberIsRequired"),
              pattern: {
                value: nationalNoRegex,
                message: t(
                  "createCustomer.messages.invalidNationalNumber" // expects 12 digits
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.nationalNumber")}
                fullWidth
                error={!!errors.national_number}
                helperText={errors.national_number?.message}
              />
            )}
          />
        </Grid>

        {/* Passport Number - optional */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="passport_number"
            control={control}
            rules={{
              // optional but must match pattern if provided
              pattern: {
                value: passportRegex,
                message: t(
                  "createCustomer.messages.invalidPassportNumber" // expects 6–8 uppercase letters/digits
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.passportNumber")}
                fullWidth
                error={!!errors.passport_number}
                helperText={errors.passport_number?.message}
              />
            )}
          />
        </Grid>

        {/* Profile Number (optional) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="profile_number"
            control={control}
            rules={{}}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createCustomer.profileNumber")}
                fullWidth
                error={!!errors.profile_number}
                helperText={errors.profile_number?.message}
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
          loading={sendOtpMutation.isPending}
        >
          {t("createCustomer.createButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>

      {/* OTP Dialog */}
      <Dialog open={otpDialogOpen} onClose={() => setOtpDialogOpen(false)}>
        <DialogTitle>{t("createCustomer.otpDialog.title")}</DialogTitle>
        <DialogContent>
          <Typography mb={2}>
            {t("createCustomer.otpDialog.description")}
          </Typography>
          <TextField
            fullWidth
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            label={t("createCustomer.otpDialog.otpLabel")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOtpDialogOpen(false)}>
            {t("createCustomer.otpDialog.cancel")}
          </Button>
          <Button
            onClick={handleVerifyOtp}
            variant="contained"
            color="primary"
            loading={verifyOtpMutation.isPending}
          >
            {t("createCustomer.otpDialog.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CreateCustomerPage;
