"use client";

import React, { useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  Autocomplete,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { createPaymentMethod, getUsersList } from "@/lib/api";

type DataField = { key: string; value: string };

type CreatePaymentMethodFormValues = {
  name: string;
  user_id: number | null;
  provider: string;
  identifier: string;
  data: DataField[];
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
      data: [{ key: "", value: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "data",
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
        data: payload.data.reduce((acc, cur) => {
          if (cur.key) acc[cur.key] = cur.value;
          return acc;
        }, {} as Record<string, string>),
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
      </Grid>

      {/* Dynamic Data Fields */}
      <Box mt={2}>
        <Typography variant="subtitle1" mb={1}>
          {t("createPaymentMethod.dataSection", {
            default: "Configuration Data",
          })}
        </Typography>
        <Grid container spacing={2}>
          {fields.map((item, idx) => (
            <React.Fragment key={item.id}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Controller
                  name={`data.${idx}.key`}
                  control={control}
                  rules={{
                    // required: t("createPaymentMethod.messages.dataKeyIsRequired"),
                    validate: (value) => {
                      // Check for duplicate keys
                      if (
                        value &&
                        control._formValues.data
                          .filter((_: any, i: any) => i !== idx)
                          .some((field: DataField) => field.key === value)
                      ) {
                        return t(
                          "createPaymentMethod.messages.dataKeyDuplicate",
                          {
                            default: "Key must be unique",
                          }
                        );
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createPaymentMethod.dataKey")}
                      fullWidth
                      error={!!errors.data?.[idx]?.key}
                      helperText={errors.data?.[idx]?.key?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Controller
                  name={`data.${idx}.value`}
                  control={control}
                  rules={
                    {
                      // required: t(
                      //   "createPaymentMethod.messages.dataValueIsRequired"
                      // ),
                    }
                  }
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("createPaymentMethod.dataValue")}
                      fullWidth
                      error={!!errors.data?.[idx]?.value}
                      helperText={errors.data?.[idx]?.value?.message}
                    />
                  )}
                />
              </Grid>
              <Grid
                size={{ xs: 12 }}
                sx={{ display: "flex", alignItems: "center" }}
              >
                <IconButton
                  aria-label="remove"
                  color="error"
                  disabled={fields.length === 1}
                  onClick={() => remove(idx)}
                >
                  <Delete />
                </IconButton>
                {idx === fields.length - 1 && (
                  <IconButton
                    aria-label="add"
                    color="primary"
                    onClick={() => append({ key: "", value: "" })}
                  >
                    <Add />
                  </IconButton>
                )}
              </Grid>
            </React.Fragment>
          ))}
        </Grid>
      </Box>

      <Box mt={2} display="flex" gap={2}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={createPaymentMethodMutation.isPending}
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
