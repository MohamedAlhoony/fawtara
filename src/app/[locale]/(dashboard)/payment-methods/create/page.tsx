"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { createPaymentMethod, getUsersList } from "@/lib/api";

type CreatePaymentMethodFormValues = {
  name: string;
  user_id: number | null;
  provider: string;
  identifier: string;
  secure_key: string;
  merchant_id: string;
  terminal_id: string;
};

function CreatePaymentMethodPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreatePaymentMethodFormValues>({
    defaultValues: {
      name: "",
      user_id: null,
      provider: "",
      identifier: "",
      secure_key: "",
      merchant_id: "",
      terminal_id: "",
    },
  });

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["usersListAll"],
    queryFn: () => getUsersList({ page: 1, limit: 1000, all: true }),
    select: (res) => res.data?.data?.data ?? [],
  });

  const users = usersData ?? [];

  const createPaymentMethodMutation = useMutation({
    mutationFn: (payload: CreatePaymentMethodFormValues) =>
      createPaymentMethod({
        name: payload.name,
        user_id: Number(payload.user_id),
        provider: payload.provider,
        identifier: payload.identifier,
        data: {
          secure_key: payload.secure_key,
          merchant_id: payload.merchant_id,
          terminal_id: payload.terminal_id,
        },
      }),
    onSuccess: (res) => {
      if (res?.data?.code === 201 || res?.data?.code === 200) {
        router.push(`/${locale}/payment-methods`);
      }
    },
  });

  const onSubmit = (data: CreatePaymentMethodFormValues) => {
    if (!data.user_id) return;
    createPaymentMethodMutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/payment-methods`);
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
        {t("createPaymentMethod.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.nameIsRequired"),
              minLength: {
                value: 3,
                message: t("createPaymentMethod.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.name")}
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>

        {/* User (owner) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="user_id"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.userIsRequired"),
            }}
            render={({ field }) => {
              const selectedUser =
                users.find((u: any) => u.id === field.value) ?? null;
              return (
                <Autocomplete
                  options={users}
                  loading={loadingUsers}
                  getOptionKey={(option) => option.id}
                  getOptionLabel={(option: any) =>
                    option.full_name || option.name || ""
                  }
                  value={selectedUser}
                  onChange={(_, newValue: any | null) =>
                    field.onChange(newValue ? newValue.id : null)
                  }
                  isOptionEqualToValue={(option: any, value: any) =>
                    option.id === value.id
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("createPaymentMethod.user")}
                      fullWidth
                      error={!!errors.user_id}
                      helperText={errors.user_id?.message}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingUsers ? (
                              <CircularProgress color="inherit" size={20} />
                            ) : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              );
            }}
          />
        </Grid>

        {/* Provider */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="provider"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.providerIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.provider")}
                fullWidth
                error={!!errors.provider}
                helperText={errors.provider?.message}
              />
            )}
          />
        </Grid>

        {/* Identifier */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="identifier"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.identifierIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.identifier")}
                fullWidth
                error={!!errors.identifier}
                helperText={errors.identifier?.message}
              />
            )}
          />
        </Grid>

        {/* Secure key */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="secure_key"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.secureKeyIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.secureKey")}
                fullWidth
                error={!!errors.secure_key}
                helperText={errors.secure_key?.message}
              />
            )}
          />
        </Grid>

        {/* Merchant ID */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="merchant_id"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.merchantIdIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.merchantId")}
                fullWidth
                error={!!errors.merchant_id}
                helperText={errors.merchant_id?.message}
              />
            )}
          />
        </Grid>

        {/* Terminal ID */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="terminal_id"
            control={control}
            rules={{
              required: t("createPaymentMethod.messages.terminalIdIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createPaymentMethod.terminalId")}
                fullWidth
                error={!!errors.terminal_id}
                helperText={errors.terminal_id?.message}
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
          loading={createPaymentMethodMutation.isPending}
        >
          {t("createPaymentMethod.createButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default CreatePaymentMethodPage;
