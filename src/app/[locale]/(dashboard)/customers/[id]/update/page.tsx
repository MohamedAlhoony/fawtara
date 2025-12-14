"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getCustomerDetails, updateCustomer } from "@/lib/api";
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useRouter, useParams } from "next/navigation";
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

type UpdateCustomerFormValues = {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
  national_number: string;
  passport_number: string;
  profile_number: string;
};

function UpdateCustomerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<UpdateCustomerFormValues>({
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

  const { data: customerRes, isLoading } = useQuery({
    queryKey: ["customer-details", id],
    queryFn: () => getCustomerDetails({ id }),
    enabled: !!id,
  });

  useEffect(() => {
    if (customerRes?.data?.data) {
      const c = customerRes.data.data;

      const stripLibyaCode = (value?: string | null) =>
        value?.startsWith("+218") ? value.slice(4) : value ?? "";

      reset({
        name: c.name ?? "",
        bank_account: c.bank_account ?? "",
        phone: stripLibyaCode(c.phone),
        whatsapp_no: stripLibyaCode(c.whatsapp_no),
        email: c.email ?? "",
        national_number: c.national_number ?? "",
        passport_number: c.passport_number ?? "",
        profile_number: c.profile_number ?? "",
      });
    }
  }, [customerRes, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateCustomerFormValues) =>
      updateCustomer({ id, ...payload }),
    onSuccess: (res) => {
      router.push(`/${locale}/customers`);
    },
  });

  const onSubmit = (data: UpdateCustomerFormValues) => {
    const stripLibyaCode = (value: string) =>
      value?.startsWith("+218") ? value.slice(4) : value;

    updateMutation.mutate({
      ...data,
      phone: stripLibyaCode(data.phone),
      whatsapp_no: stripLibyaCode(data.whatsapp_no),
    });
  };

  const handleCancel = () => {
    router.push(`/${locale}/customers`);
  };

  if (isLoading) {
    return (
      <Box mt={4} display="flex" justifyContent="center" alignItems="center">
        <CircularProgress />
      </Box>
    );
  }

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
        {t("updateCustomer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("updateCustomer.messages.nameIsRequired"),
              minLength: {
                value: 10,
                message: t("updateCustomer.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.name")}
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
            rules={{}}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.bankAccount")}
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
              required: t("updateCustomer.messages.phoneIsRequired"),
              pattern: {
                value: phoneRegex,
                message: t("updateCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.phone")}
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
              pattern: {
                value: phoneRegex,
                message: t("updateCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.whatsapp")}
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
              pattern: {
                value: emailRegex,
                message: t("updateCustomer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.email")}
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
              required: t("updateCustomer.messages.nationalNumberIsRequired"),
              pattern: {
                value: nationalNoRegex,
                message: t(
                  "updateCustomer.messages.invalidNationalNumber" // expects 13 digits
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.nationalNumber")}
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
                  "updateCustomer.messages.invalidPassportNumber" // expects 6–8 uppercase letters/digits
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateCustomer.passportNumber")}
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
                label={t("updateCustomer.profileNumber")}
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
          loading={updateMutation.isPending}
        >
          {t("updateCustomer.updateButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateCustomerPage;
