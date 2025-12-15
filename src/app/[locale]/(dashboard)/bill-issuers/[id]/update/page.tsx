"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";
import { FrontendPermissions } from "@/lib/constants/permissions";
import {
  getBillIssuerById,
  getActivityTypes,
  updateBillIssuer,
} from "@/lib/api";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type CommissionType = "PERCENTAGE" | "FIXED";

type UpdateBillIssuerFormValues = {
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

function UpdateBillIssuerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const billIssuerId = params?.id;
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<UpdateBillIssuerFormValues>({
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

  const { data: billIssuerRes, isLoading: loadingBillIssuer } = useQuery({
    queryKey: ["billIssuer", billIssuerId],
    queryFn: () => getBillIssuerById({ billIssuerId: String(billIssuerId) }),
    enabled: !!billIssuerId,
  });

  useEffect(() => {
    const billIssuer = billIssuerRes?.data?.data;
    if (!billIssuer) return;

    reset({
      arabicName: billIssuer.name_ar ?? "",
      englishName: billIssuer.name_en ?? "",
      category: billIssuer.category ?? "COMPANY",
      email: billIssuer.email ?? "",
      authorizedEmployee: billIssuer.authorized_employee ?? "",
      authorizedPhoneNumber: billIssuer.authorized_phone ?? "",
      activityTypeId: billIssuer.activity_type_id
        ? String(billIssuer.activity_type_id)
        : "",
      commissionType: (billIssuer.commission_type ??
        "PERCENTAGE") as CommissionType,
      commissionValue: billIssuer.commission_value
        ? String(billIssuer.commission_value)
        : "",
      becomCommissionType: (billIssuer.becom_commission_type ??
        "PERCENTAGE") as CommissionType,
      becomCommissionValue: billIssuer.becom_commission_value
        ? String(billIssuer.becom_commission_value)
        : "",
      logo: null,
    });
  }, [billIssuerRes, reset]);

  const mutation = useMutation({
    mutationFn: (payload: UpdateBillIssuerFormValues) =>
      updateBillIssuer({
        id: String(billIssuerId),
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
      router.push(`/${locale}/bill-issuers`);
    },
  });

  const onSubmit = (data: UpdateBillIssuerFormValues) => {
    if (!billIssuerId) return;
    mutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/bill-issuers`);
  };

  if (loadingBillIssuer) {
    return (
      <Box mt={4} display="flex" justifyContent="center">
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
        {t("updateBillIssuer.title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Arabic Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="arabicName"
            control={control}
            rules={{
              required: t("updateBillIssuer.messages.arabicNameIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateBillIssuer.arabicName")}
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
              required: t("updateBillIssuer.messages.englishNameIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateBillIssuer.englishName")}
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
              required: t("updateBillIssuer.messages.categoryIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("updateBillIssuer.category")}
                fullWidth
                error={!!errors.category}
                helperText={errors.category?.message}
              >
                <MenuItem value="COMPANY">
                  {t("updateBillIssuer.categories.COMPANY")}
                </MenuItem>
                <MenuItem value="INDIVIDUAL">
                  {t("updateBillIssuer.categories.INDIVIDUAL")}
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
              required: t("updateBillIssuer.messages.emailIsRequired"),
              pattern: {
                value: emailRegex,
                message: t("updateBillIssuer.messages.invalidEmail"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateBillIssuer.email")}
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
                "updateBillIssuer.messages.authorizedEmployeeIsRequired"
              ),
              minLength: {
                value: 10,
                message: t(
                  "updateBillIssuer.messages.authorizedEmployeeMinLength"
                ),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateBillIssuer.authorizedEmployee")}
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
                "updateBillIssuer.messages.authorizedPhoneIsRequired"
              ),
              pattern: {
                value: phoneRegex,
                message: t("updateBillIssuer.messages.invalidPhone"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("updateBillIssuer.authorizedPhone")}
                fullWidth
                error={!!errors.authorizedPhoneNumber}
                helperText={errors.authorizedPhoneNumber?.message}
              />
            )}
          />
        </Grid>

        {/* Activity Type Id */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="activityTypeId"
            control={control}
            rules={{
              required: t("updateBillIssuer.messages.activityTypeIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("updateBillIssuer.activityTypeId")}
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

        {/* Commission Type */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="commissionType"
            control={control}
            rules={{
              required: t("updateBillIssuer.messages.commissionTypeIsRequired"),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("updateBillIssuer.commissionType")}
                fullWidth
                error={!!errors.commissionType}
                helperText={errors.commissionType?.message}
              >
                <MenuItem value="PERCENTAGE">
                  {t("updateBillIssuer.commissionTypes.PERCENTAGE")}
                </MenuItem>
                <MenuItem value="FIXED">
                  {t("updateBillIssuer.commissionTypes.FIXED")}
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
                "updateBillIssuer.messages.commissionValueIsRequired"
              ),
              validate: (v) =>
                !isNaN(Number(v)) ||
                (t("updateBillIssuer.messages.invalidCommissionValue") as any),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label={t("updateBillIssuer.commissionValue")}
                fullWidth
                error={!!errors.commissionValue}
                helperText={errors.commissionValue?.message}
              />
            )}
          />
        </Grid>

        {/* Becom Commission Type */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="becomCommissionType"
            control={control}
            rules={{
              required: t(
                "updateBillIssuer.messages.becomCommissionTypeIsRequired"
              ),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("updateBillIssuer.becomCommissionType")}
                fullWidth
                error={!!errors.becomCommissionType}
                helperText={errors.becomCommissionType?.message}
              >
                <MenuItem value="PERCENTAGE">
                  {t("updateBillIssuer.commissionTypes.PERCENTAGE")}
                </MenuItem>
                <MenuItem value="FIXED">
                  {t("updateBillIssuer.commissionTypes.FIXED")}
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
                "updateBillIssuer.messages.becomCommissionValueIsRequired"
              ),
              validate: (v) =>
                !isNaN(Number(v)) ||
                (t(
                  "updateBillIssuer.messages.invalidBecomCommissionValue"
                ) as any),
            }}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label={t("updateBillIssuer.becomCommissionValue")}
                fullWidth
                error={!!errors.becomCommissionValue}
                helperText={errors.becomCommissionValue?.message}
              />
            )}
          />
        </Grid>

        {/* Logo (file, make required on update as well) */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="logo"
            control={control}
            rules={{
              required: t("updateBillIssuer.messages.logoIsRequired"),
            }}
            render={({ field: { onChange, value, ...rest } }) => (
              <>
                <TextField
                  {...rest}
                  type="file"
                  fullWidth
                  label={t("updateBillIssuer.logo")}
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
          {t("updateBillIssuer.updateButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("common.cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateBillIssuerPage;
