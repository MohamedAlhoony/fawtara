"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createRole, fetchPermissions } from "@/lib/api";
import { Box, TextField, Button, Grid, Autocomplete } from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";

type FormValues = {
  title: string;
  permissions: number[];
};

function CreateRolePage() {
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
      title: "",
      permissions: [],
    },
  });

  const { data: permissionsRes, isLoading: isLoadingPermissions } = useQuery({
    queryKey: ["createRole-permissions"],
    queryFn: fetchPermissions,
    select: (data) => data.data,
  });

  const createRoleMutation = useMutation({
    mutationFn: (payload: any) => createRole(payload),
    onSuccess: () => {
      router.push(`/${locale}/roles`);
    },
  });

  const onSubmit = (data: FormValues) => {
    const payload = {
      title: data.title,
      permissions: data.permissions,
    };
    createRoleMutation.mutate(payload);
  };

  const permissions = permissionsRes?.data || [];

  return (
    <PermissionGuard permission="role_create">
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
        <h2>{t("createRole.title")}</h2>
        <Grid container spacing={2}>
          <GridField
            name="title"
            label={t("createRole.roleName")}
            control={control}
            rules={{
              required: t("createRole.messages.roleNameIsRequired"),
              minLength: {
                value: 3,
                message: t("createRole.messages.roleNameMinLength"),
              },
            }}
            error={errors.title}
          />

          {/* Permissions (multi-select) */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Controller
              name="permissions"
              control={control}
              rules={{
                validate: (value: number[]) =>
                  (value && value.length > 0) ||
                  t("createRole.messages.permissionsIsRequired"),
              }}
              render={({ field }) => {
                const selected = permissions.filter((p: any) =>
                  (field.value || []).includes(p.id)
                );
                return (
                  <Autocomplete
                    multiple
                    options={permissions}
                    getOptionLabel={(option: any) => option.title}
                    getOptionKey={(option: any) => option.id}
                    value={selected}
                    onChange={(_, value) =>
                      field.onChange(value.map((v: any) => v.id))
                    }
                    loading={isLoadingPermissions}
                    disableCloseOnSelect
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={t("createRole.permissions")}
                        variant="outlined"
                        error={!!errors.permissions}
                        helperText={errors.permissions?.message as string}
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
            loading={createRoleMutation.isPending}
          >
            {t("createRole.createButton")}
          </Button>
          <Button
            type="button"
            variant="outlined"
            color="secondary"
            sx={{ ml: 2 }}
            onClick={() => router.push(`/${locale}/roles`)}
          >
            {t("common.cancel", { defaultValue: "Cancel" })}
          </Button>
        </Box>
      </Box>
    </PermissionGuard>
  );
}

const GridField = ({
  name,
  label,
  control,
  rules,
  error,
  type = "text",
}: {
  name: keyof FormValues;
  label: string;
  control: any;
  rules: any;
  error: any;
  type?: string;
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

export default CreateRolePage;
