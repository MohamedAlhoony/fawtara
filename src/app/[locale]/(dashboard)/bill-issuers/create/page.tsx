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
  MenuItem,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";
import { FrontendPermissions } from "@/lib/constants/permissions";
import { createBillIssuer, getActivityTypes } from "@/lib/api";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type CommissionType = "PERCENTAGE" | "FIXED";

type CreateBillIssuerFormValues = {
  arabicName: string;
  englishName: string;
  category: "COMPANY" | "INDIVIDUAL";
  email: string;
  authorizedEmployee: string;
  authorizedPhoneNumber: string;
  activityTypeId: string;
  commissionType: CommissionType;
  commissionValue: string;
  becomCommissionType: CommissionType;
  becomCommissionValue: string;
  logo: File | null;
};

function CreateBillIssuerPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateBillIssuerFormValues>({
    defaultValues: {
      arabicName: "",
      englishName: "",
      category: "COMPANY",
      email: "",
      authorizedEmployee: "",
      authorizedPhoneNumber: "",
      activityTypeId: "",
      commissionType: "PERCENTAGE",
      commissionValue: "",
      becomCommissionType: "PERCENTAGE",
      becomCommissionValue: "",
      logo: null,
    },
  });

  const { data: activityTypesRes, isLoading: loadingActivityTypes } = useQuery({
    queryKey: ["activityTypes"],
    queryFn: () => getActivityTypes({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  const activityTypes: { id: number; name: string }[] =
    activityTypesRes?.data?.data?.data ?? [];

  const mutation = useMutation({
    mutationFn: (payload: CreateBillIssuerFormValues) =>
      createBillIssuer({
        arabicName: payload.arabicName,
        englishName: payload.englishName,
        category: payload.category,
        email: payload.email,
        authorizedEmployee: payload.authorizedEmployee,
        authorizedPhoneNumber: payload.authorizedPhoneNumber,
        activityTypeId: payload.activityTypeId,
        commissionType: payload.commissionType,
        commissionValue: payload.commissionValue,
        becomCommissionType: payload.becomCommissionType,
        becomCommissionValue: payload.becomCommissionValue,
        logo: payload.logo ?? undefined,
      }),
    onSuccess: (res) => {
      if (res?.data?.code === 201) {
        router.push(`/${locale}/bill-issuers`);
      }
    },
  });

  const onSubmit = (data: CreateBillIssuerFormValues) => {
    mutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/bill-issuers`);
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
        {t("createBillIssuer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Arabic Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="arabicName"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.arabicNameIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createBillIssuer.arabicName")}
                fullWidth
                error={!!errors.arabicName}
                helperText={errors.arabicName?.message}
              />
            )}
          />
        </Grid>

        {/* English Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="englishName"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.englishNameIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createBillIssuer.englishName")}
                fullWidth
                error={!!errors.englishName}
                helperText={errors.englishName?.message}
              />
            )}
          />
        </Grid>

        {/* Category */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="category"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.categoryIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("createBillIssuer.category")}
                fullWidth
                error={!!errors.category}
                helperText={errors.category?.message}
              >
                <MenuItem value="COMPANY">
                  {t("createBillIssuer.categories.COMPANY")}
                </MenuItem>
                <MenuItem value="INDIVIDUAL">
                  {t("createBillIssuer.categories.INDIVIDUAL")}
                </MenuItem>
              </TextField>
            )}
          />
        </Grid>

        {/* Email */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="email"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.emailIsRequired"),
              pattern: {
                value: emailRegex,
                message: t("createBillIssuer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createBillIssuer.email")}
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />
        </Grid>

        {/* Authorized Employee */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="authorizedEmployee"
            control={control}
            rules={{
              required: t(
                "createBillIssuer.messages.authorizedEmployeeIsRequired"
              ),
              minLength: {
                value: 10,
                message: t(
                  "createBillIssuer.messages.authorizedEmployeeMinLength"
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createBillIssuer.authorizedEmployee")}
                fullWidth
                error={!!errors.authorizedEmployee}
                helperText={errors.authorizedEmployee?.message}
              />
            )}
          />
        </Grid>

        {/* Authorized Phone Number */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="authorizedPhoneNumber"
            control={control}
            rules={{
              required: t(
                "createBillIssuer.messages.authorizedPhoneIsRequired"
              ),
              pattern: {
                value: phoneRegex,
                message: t("createBillIssuer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("createBillIssuer.authorizedPhone")}
                fullWidth
                error={!!errors.authorizedPhoneNumber}
                helperText={errors.authorizedPhoneNumber?.message}
              />
            )}
          />
        </Grid>

        {/* Activity Type Id (now select with getActivityTypes) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="activityTypeId"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.activityTypeIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("createBillIssuer.activityTypeId")}
                fullWidth
                disabled={loadingActivityTypes}
                error={!!errors.activityTypeId}
                helperText={errors.activityTypeId?.message}
              >
                {activityTypes.map((at) => (
                  <MenuItem key={at.id} value={String(at.id)}>
                    {at.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>

        {/* Commission Type (select) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="commissionType"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.commissionTypeIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("createBillIssuer.commissionType")}
                fullWidth
                error={!!errors.commissionType}
                helperText={errors.commissionType?.message}
              >
                <MenuItem value="PERCENTAGE">
                  {t("createBillIssuer.commissionTypes.PERCENTAGE")}
                </MenuItem>
                <MenuItem value="FIXED">
                  {t("createBillIssuer.commissionTypes.FIXED")}
                </MenuItem>
              </TextField>
            )}
          />
        </Grid>

        {/* Commission Value */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="commissionValue"
            control={control}
            rules={{
              required: t(
                "createBillIssuer.messages.commissionValueIsRequired"
              ),
              validate: (v) =>
                !isNaN(Number(v)) ||
                (t("createBillIssuer.messages.invalidCommissionValue") as any),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label={t("createBillIssuer.commissionValue")}
                fullWidth
                error={!!errors.commissionValue}
                helperText={errors.commissionValue?.message}
              />
            )}
          />
        </Grid>

        {/* Becom Commission Type (select) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="becomCommissionType"
            control={control}
            rules={{
              required: t(
                "createBillIssuer.messages.becomCommissionTypeIsRequired"
              ),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("createBillIssuer.becomCommissionType")}
                fullWidth
                error={!!errors.becomCommissionType}
                helperText={errors.becomCommissionType?.message}
              >
                <MenuItem value="PERCENTAGE">
                  {t("createBillIssuer.commissionTypes.PERCENTAGE")}
                </MenuItem>
                <MenuItem value="FIXED">
                  {t("createBillIssuer.commissionTypes.FIXED")}
                </MenuItem>
              </TextField>
            )}
          />
        </Grid>

        {/* Becom Commission Value */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="becomCommissionValue"
            control={control}
            rules={{
              required: t(
                "createBillIssuer.messages.becomCommissionValueIsRequired"
              ),
              validate: (v) =>
                !isNaN(Number(v)) ||
                (t(
                  "createBillIssuer.messages.invalidBecomCommissionValue"
                ) as any),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label={t("createBillIssuer.becomCommissionValue")}
                fullWidth
                error={!!errors.becomCommissionValue}
                helperText={errors.becomCommissionValue?.message}
              />
            )}
          />
        </Grid>

        {/* Logo (file) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="logo"
            control={control}
            rules={{
              required: t("createBillIssuer.messages.logoIsRequired"),
            }}
            render={({ field: { onChange, value, ...rest } }) => (
              <>
                <TextField
                  {...rest}
                  type="file"
                  fullWidth
                  label={t("createBillIssuer.logo")}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.logo}
                  helperText={errors.logo?.message}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0] ?? null;
                    onChange(file);
                  }}
                />
                {value && (
                  <Typography variant="caption">
                    {(value as File | null)?.name}
                  </Typography>
                )}
              </>
            )}
          />
        </Grid>
      </Grid>

      <Box mt={2} display="flex" gap={2}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={mutation.isPending}
          loading={mutation.isPending}
        >
          {t("createBillIssuer.createButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default CreateBillIssuerPage;
