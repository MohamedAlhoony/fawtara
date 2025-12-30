"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getSubCustomerDetails, updateSubCustomer } from "@/lib/api";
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
import { emailRegex, phoneRegex } from "@/utils/helpers";

type UpdateSubCustomerFormValues = {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
};

function UpdateSubCustomerPage() {
  const router = useRouter();
  const params = useParams<{ id: string; subId: string }>();
  const customerId = Number(params.id);
  const subCustomerId = params.subId;
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<UpdateSubCustomerFormValues>({
    defaultValues: {
      name: "",
      bank_account: "",
      phone: "",
      whatsapp_no: "",
      email: "",
    },
  });

  const { data: subCustomerRes, isLoading } = useQuery({
    queryKey: ["sub-customer-details", subCustomerId],
    queryFn: () => getSubCustomerDetails({ id: subCustomerId }),
    enabled: !!subCustomerId,
  });

  useEffect(() => {
    if (subCustomerRes?.data?.data) {
      const sc = subCustomerRes.data.data;
      const stripLibyaCode = (value?: string | null) =>
        value?.startsWith("+218") ? value.slice(4) : value ?? "";

      reset({
        name: sc.name ?? "",
        bank_account: sc.bank_account ?? "",
        phone: stripLibyaCode(sc.phone),
        whatsapp_no: stripLibyaCode(sc.whatsapp_no),
        email: sc.email ?? "",
      });
    }
  }, [subCustomerRes, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateSubCustomerFormValues) => {
      const stripLibyaCode = (value: string) =>
        value?.startsWith("+218") ? value.slice(4) : value;

      return updateSubCustomer({
        id: subCustomerId,
        name: payload.name,
        bank_account: payload.bank_account,
        phone: stripLibyaCode(payload.phone),
        whatsapp_no: stripLibyaCode(payload.whatsapp_no || ""),
        email: payload.email || "",
        customer_id: customerId,
      });
    },
    onSuccess: () => {
      router.push(`/${locale}/customers/${customerId}/sub-customers`);
    },
  });

  const onSubmit = (data: UpdateSubCustomerFormValues) => {
    updateMutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/customers/${customerId}/sub-customers`);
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
        {t("updateSubCustomer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name (required) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("updateSubCustomer.messages.nameIsRequired"),
              minLength: {
                value: 10,
                message: t("updateSubCustomer.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateSubCustomer.name")}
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
            rules={{
              required: t("updateSubCustomer.messages.bankAccountIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateSubCustomer.bankAccount")}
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
              required: t("updateSubCustomer.messages.phoneIsRequired"),
              pattern: {
                value: phoneRegex,
                message: t("updateSubCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                placeholder="91-XXXXXXX"
                label={t("updateSubCustomer.phone")}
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
                message: t("updateSubCustomer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                placeholder="91-XXXXXXX"
                label={t("updateSubCustomer.whatsapp")}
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
                message: t("updateSubCustomer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateSubCustomer.email")}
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
          loading={updateMutation.isPending}
        >
          {t("updateSubCustomer.updateButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateSubCustomerPage;
