"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { createSubCustomer } from "@/lib/api";
import { Box, TextField, Button, Grid, Typography } from "@mui/material";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type CreateSubCustomerFormValues = {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
};

function CreateSubCustomerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateSubCustomerFormValues>({
    defaultValues: {
      name: "",
      bank_account: "",
      phone: "",
      whatsapp_no: "",
      email: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateSubCustomerFormValues) => {
      const stripLibyaCode = (value: string) =>
        value?.startsWith("+218") ? value.slice(4) : value;

      return createSubCustomer({
        name: payload.name,
        bank_account: payload.bank_account,
        phone: stripLibyaCode(payload.phone),
        whatsapp_no: stripLibyaCode(payload.whatsapp_no || ""),
        email: payload.email || "",
        customer_id: customerId,
      });
    },
    onSuccess: (res) => {
      router.push(`/${locale}/customers/${customerId}/sub-customers`);
    },
  });

  const onSubmit = (data: CreateSubCustomerFormValues) => {
    createMutation.mutate(data);
  };

  const handleCancel = () => {
    router.back();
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
        {t("createSubCustomer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name (required) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("createSubCustomer.messages.nameIsRequired"),
              minLength: {
                value: 10, // was 3
                message: t("createSubCustomer.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createSubCustomer.name")}
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>

        {/* Bank Account (required) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="bank_account"
            control={control}
            rules={
              {
                // required: t("createSubCustomer.messages.bankAccountIsRequired"),
              }
            }
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createSubCustomer.bankAccount")}
                fullWidth
                error={!!errors.bank_account}
                helperText={errors.bank_account?.message}
              />
            )}
          />
        </Grid>

        {/* Phone (required) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="phone"
            control={control}
            rules={{
              // required: t("createSubCustomer.messages.phoneIsRequired"),
              pattern: {
                value: phoneRegex,
                message: t("createSubCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                placeholder="91-XXXXXXX"
                label={t("createSubCustomer.phone")}
                fullWidth
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            )}
          />
        </Grid>

        {/* WhatsApp (optional) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="whatsapp_no"
            control={control}
            rules={{
              pattern: {
                value: phoneRegex,
                message: t("createSubCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                placeholder="91-XXXXXXX"
                label={t("createSubCustomer.whatsapp")}
                fullWidth
                error={!!errors.whatsapp_no}
                helperText={errors.whatsapp_no?.message}
              />
            )}
          />
        </Grid>

        {/* Email (optional) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="email"
            control={control}
            rules={{
              pattern: {
                value: emailRegex,
                message: t("createSubCustomer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createSubCustomer.email")}
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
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
          loading={createMutation.isPending}
        >
          {t("createSubCustomer.createButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default CreateSubCustomerPage;
