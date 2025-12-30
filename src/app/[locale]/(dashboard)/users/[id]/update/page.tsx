"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getUserById,
  getBillIssuersList,
  getRolesList,
  updateUser,
} from "@/lib/api";
import { Box, TextField, Button, Grid, Autocomplete } from "@mui/material";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type FormValues = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  billIssuerId: string;
  roles: number[];
};

function UpdateUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params?.id as string;
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      phone: "",
      billIssuerId: "",
      roles: [],
    },
  });

  const { data: userRes, isLoading: isLoadingUser } = useQuery({
    queryKey: ["updateUser-user", userId],
    queryFn: () => getUserById({ userId }),
    enabled: !!userId,
    select: (data) => data.data.data,
  });

  const { data: billIssuersRes, isLoading: isLoadingBillIssuers } = useQuery({
    queryKey: ["updateUser-billIssuers"],
    queryFn: () => getBillIssuersList({ page: 1, limit: 1000 }),
    select: (data) => data.data,
  });

  const { data: rolesRes, isLoading: isLoadingRoles } = useQuery({
    queryKey: ["updateUser-roles"],
    queryFn: () => getRolesList({ page: 1, limit: 1000 }),
    select: (data) => data.data,
  });

  useEffect(() => {
    if (userRes) {
      reset({
        fullName: userRes.full_name || "",
        username: userRes.name || "",
        email: userRes.email || "",
        phone: userRes.phone || "",
        billIssuerId: userRes.bill_issuer_id || "",
        roles: (userRes.roles || []).map((r: any) => r.id),
      });
    }
  }, [userRes, reset]);

  const updateUserMutation = useMutation({
    mutationFn: (payload: any) => updateUser(payload),
    onSuccess: () => {
      router.push(`/${locale}/users`);
    },
  });

  const onSubmit = (data: FormValues) => {
    const payload = {
      userId,
      bill_issuer_id: data.billIssuerId,
      full_name: data.fullName,
      name: data.username,
      email: data.email,
      phone: data.phone,
      roles: data.roles,
    };
    updateUserMutation.mutate(payload);
  };

  const billIssuers = billIssuersRes?.data?.data || [];
  const roles = rolesRes?.data?.data || [];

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
      <h2>{t("updateUser.title")}</h2>

      <Grid container spacing={2}>
        <GridField
          name="fullName"
          label={t("updateUser.fullName")}
          control={control}
          rules={{
            required: t("updateUser.messages.fullNameIsRequired"),
            minLength: {
              value: 5,
              message: t("updateUser.messages.fullNameMinLength"),
            },
          }}
          error={errors.fullName}
        />

        {/* Username */}
        <GridField
          name="username"
          label={t("updateUser.username")}
          control={control}
          rules={{
            required: t("updateUser.messages.usernameIsRequired"),
          }}
          error={errors.username}
        />

        {/* Email */}
        <GridField
          name="email"
          label={t("updateUser.email")}
          control={control}
          rules={{
            required: t("updateUser.messages.emailIsRequired"),
            pattern: {
              value: emailRegex,
              message: t("updateUser.messages.invalidEmail"),
            },
          }}
          error={errors.email}
        />

        {/* Phone */}
        <GridField
          name="phone"
          placeholder="9X-XXXXXXX"
          label={t("updateUser.phone")}
          control={control}
          rules={{
            required: t("updateUser.messages.phoneIsRequired"),
            pattern: {
              value: phoneRegex,
              message: t("updateUser.messages.invalidPhone"),
            },
          }}
          error={errors.phone}
        />

        {/* Bill issuer */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="billIssuerId"
            control={control}
            rules={{
              required: t("updateUser.messages.billIssuerIsRequired"),
            }}
            render={({ field }) => (
              <Autocomplete
                options={billIssuers}
                getOptionLabel={(option: any) =>
                  locale === "ar"
                    ? option.name_ar ?? option.name
                    : option.name_en ?? option.name
                }
                value={
                  billIssuers.find(
                    (bi: any) => String(bi.id) === String(field.value)
                  ) || null
                }
                onChange={(_, value) =>
                  field.onChange(value ? String(value.id) : "")
                }
                loading={isLoadingBillIssuers}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("updateUser.billIssuer")}
                    variant="outlined"
                    error={!!errors.billIssuerId}
                    helperText={errors.billIssuerId?.message}
                  />
                )}
              />
            )}
          />
        </Grid>

        {/* Roles (multi-select) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="roles"
            control={control}
            rules={{
              validate: (value: number[]) =>
                (value && value.length > 0) ||
                t("updateUser.messages.rolesIsRequired"),
            }}
            render={({ field }) => {
              const selected = roles.filter((r: any) =>
                (field.value || []).includes(r.id)
              );
              return (
                <Autocomplete
                  multiple
                  options={roles}
                  getOptionLabel={(option: any) => option.title}
                  getOptionKey={(option: any) => option.id}
                  value={selected}
                  onChange={(_, value) =>
                    field.onChange(value.map((v: any) => v.id))
                  }
                  loading={isLoadingRoles}
                  disableCloseOnSelect
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("updateUser.roles")}
                      variant="outlined"
                      error={!!errors.roles}
                      helperText={errors.roles?.message as string}
                    />
                  )}
                />
              );
            }}
          />
        </Grid>
      </Grid>

      <Box mt={2}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          loading={updateUserMutation.isPending}
        >
          {t("updateUser.updateButton")}
        </Button>
        <Button
          type="button"
          variant="outlined"
          color="secondary"
          sx={{ ml: 2 }}
          onClick={() => router.push(`/${locale}/users`)}
        >
          {t("common.cancel", { defaultValue: "Cancel" })}
        </Button>
      </Box>
    </Box>
  );
}

const GridField = ({
  name,
  label,
  control,
  rules,
  error,
  placeholder,
  type = "text",
}: {
  name: keyof FormValues;
  label: string;
  control: any;
  rules: any;
  error: any;
  type?: string;
  placeholder?: string;
}) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Controller
      name={name as any}
      control={control}
      rules={rules}
      render={({ field }) => (
        <TextField
          {...field}
          placeholder={placeholder ?? ""}
          value={field.value ?? ""}
          label={label}
          variant="outlined"
          type={type}
          fullWidth
          error={!!error}
          helperText={error?.message}
        />
      )}
    />
  </Grid>
);

export default UpdateUserPage;
