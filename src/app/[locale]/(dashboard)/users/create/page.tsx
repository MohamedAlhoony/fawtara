"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createUser, getBillIssuersList, getRolesList } from "@/lib/api";
import { Box, TextField, Button, Grid, Autocomplete } from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { emailRegex, phoneRegex } from "@/utils/helpers";
import { PermissionGuard } from "@/components/PermissionGuard";
import { FrontendPermissions } from "@/lib/constants/permissions";

type FormValues = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  billIssuerId: string;
  roles: number[];
};

function CreateUserPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      billIssuerId: "",
      roles: [],
    },
  });

  const { data: billIssuersRes, isLoading: isLoadingBillIssuers } = useQuery({
    queryKey: ["createUser-billIssuers"],
    queryFn: () => getBillIssuersList({ page: 1, limit: 1000 }),
    select: (data) => data.data,
  });

  const { data: rolesRes, isLoading: isLoadingRoles } = useQuery({
    queryKey: ["createUser-roles"],
    queryFn: () => getRolesList({ page: 1, limit: 1000 }),
    select: (data) => data.data,
  });

  const createUserMutation = useMutation({
    mutationFn: (payload: any) => createUser(payload),
    onSuccess: () => {
      router.push(`/${locale}/users`);
    },
  });

  const onSubmit = (data: FormValues) => {
    const payload = {
      bill_issuer_id: data.billIssuerId,
      full_name: data.fullName,
      name: data.username,
      email: data.email,
      password: data.password,
      phone: data.phone,
      roles: data.roles,
    };

    createUserMutation.mutate(payload);
  };

  const billIssuers = billIssuersRes?.data?.data || [];
  const roles = rolesRes?.data?.data || [];

  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?]).{8,}$/;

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
      <h2>{t("createUser.title")}</h2>

      <Grid container spacing={2}>
        <GridField
          name="fullName"
          label={t("createUser.fullName")}
          control={control}
          rules={{
            required: t("createUser.messages.fullNameIsRequired"),
            minLength: {
              value: 5,
              message: t("createUser.messages.fullNameMinLength"),
            },
          }}
          error={errors.fullName}
        />

        {/* Username */}
        <GridField
          name="username"
          label={t("createUser.username")}
          control={control}
          rules={{
            required: t("createUser.messages.usernameIsRequired"),
          }}
          error={errors.username}
        />

        {/* Email */}
        <GridField
          name="email"
          label={t("createUser.email")}
          control={control}
          rules={{
            required: t("createUser.messages.emailIsRequired"),
            pattern: {
              value: emailRegex,
              message: t("createUser.messages.invalidEmail"),
            },
          }}
          error={errors.email}
        />

        {/* Phone */}
        <GridField
          name="phone"
          placeholder="9X-XXXXXXX"
          label={t("createUser.phone")}
          control={control}
          rules={{
            required: t("createUser.messages.phoneIsRequired"),
            // pattern: {
            //   value: phoneRegex,
            //   message: t("createUser.messages.invalidPhone"),
            // },
          }}
          error={errors.phone}
        />

        {/* Password */}
        <GridField
          name="password"
          label={t("createUser.password")}
          control={control}
          type="password"
          rules={{
            required: t("createUser.messages.passwordIsRequired"),
            pattern: {
              value: passwordRegex,
              message: t("createUser.messages.passwordPattern"),
            },
          }}
          error={errors.password}
        />

        {/* Confirm password */}
        <GridField
          name="confirmPassword"
          label={t("createUser.confirmPassword")}
          control={control}
          type="password"
          rules={{
            required: t("createUser.messages.confirmPasswordIsRequired"),
            validate: (value: string) =>
              value === watch("password") ||
              t("createUser.messages.passwordsDoNotMatch"),
          }}
          error={errors.confirmPassword}
        />

        {/* Bill issuer */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="billIssuerId"
            control={control}
            rules={{
              required: t("createUser.messages.billIssuerIsRequired"),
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
                    label={t("createUser.billIssuer")}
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
                t("createUser.messages.rolesIsRequired"),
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
                  disableCloseOnSelect // <-- keep menu open on select
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("createUser.roles")}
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
          loading={createUserMutation.isPending}
        >
          {t("createUser.createButton")}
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
  type = "text",
  placeholder,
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
          value={field.value ?? ""}
          label={label}
          placeholder={placeholder ?? ""}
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

export default CreateUserPage;
