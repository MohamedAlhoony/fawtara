"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  MenuItem,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";
import { FrontendPermissions } from "@/lib/constants/permissions";
import { createBillIssuer, getActivityTypes } from "@/lib/api";
import { emailRegex, phoneRegex } from "@/utils/helpers";

type CommissionStructure = {
  service_id: "GECOL" | "Fawtara";
  sales_target: number;
  starting_package_value: number;
  libyana_commission_percentage: number;
  company_commission_percentage: number;
  becom_commission_percentage: number;
};

type CreateBillIssuerFormValues = {
  arabicName: string;
  englishName: string;
  category: "COMPANY" | "INDIVIDUAL";
  email: string;
  authorizedEmployee: string;
  authorizedPhoneNumber: string;
  activityTypeId: string;
  logo: File | null;
  commission_structures: CommissionStructure[];
};

function CreateBillIssuerPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CreateBillIssuerFormValues>({
    defaultValues: {
      arabicName: "",
      englishName: "",
      category: "COMPANY",
      email: "",
      authorizedEmployee: "",
      authorizedPhoneNumber: "",
      activityTypeId: "",
      logo: null,
      commission_structures: [
        {
          service_id: "GECOL",
          sales_target: 0,
          starting_package_value: 0,
          libyana_commission_percentage: 0,
          company_commission_percentage: 0,
          becom_commission_percentage: 0,
        },
      ],
    },
  });

  const commission_structures = watch("commission_structures");

  const handleAddCommission = () => {
    setValue("commission_structures", [
      ...commission_structures,
      {
        service_id: "GECOL",
        sales_target: 0,
        starting_package_value: 0,
        libyana_commission_percentage: 0,
        company_commission_percentage: 0,
        becom_commission_percentage: 0,
      },
    ]);
  };

  const handleRemoveCommission = (idx: number) => {
    if (commission_structures.length === 1) return;
    setValue(
      "commission_structures",
      commission_structures.filter((_, i) => i !== idx)
    );
  };

  const { data: activityTypesRes, isLoading: loadingActivityTypes } = useQuery({
    queryKey: ["activityTypes"],
    queryFn: () => getActivityTypes({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  const activityTypes: { id: number; name: string }[] =
    activityTypesRes?.data?.data ?? [];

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
        logo: payload.logo ?? undefined,
        commission_structures: payload.commission_structures,
      }),
    onSuccess: (res) => {
      if (res?.data?.code === 201) {
        router.push(`/${locale}/bill-issuers`);
      }
    },
  });

  const onSubmit = (data: CreateBillIssuerFormValues) => {
    // commission_structures is already up to date in form state
    mutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/bill-issuers`);
  };

  // Service ID options with translations
  const serviceIdOptions = [
    { value: "GECOL", label: t("createBillIssuer.serviceIdOptions.GECOL") },
    { value: "Fawtara", label: t("createBillIssuer.serviceIdOptions.Fawtara") },
  ];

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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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

        {/* Commission Structures (multiple inputs) */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle1" mb={1}>
            {t("createBillIssuer.commissionStructures")}
            <Button
              color="primary"
              aria-label={t("createBillIssuer.addCommission")}
              onClick={handleAddCommission}
              size="large"
              sx={{ ml: 1 }}
              variant="outlined"
            >
              <AddIcon fontSize="small" />
            </Button>
          </Typography>
          {commission_structures.map((cs, idx) => (
            <Grid
              container
              spacing={2}
              key={idx}
              alignItems="center"
              sx={{ mb: 1, border: "1px solid #eee", borderRadius: 1, p: 1 }}
            >
              <Grid size={{ xs: 3 }}>
                <TextField
                  select
                  label={t("createBillIssuer.serviceId")}
                  value={cs.service_id}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.service_id`,
                      e.target.value as "GECOL" | "Fawtara"
                    )
                  }
                  fullWidth
                >
                  {serviceIdOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 3 }}>
                <TextField
                  label={t("createBillIssuer.salesTarget")}
                  type="number"
                  value={cs.sales_target}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.sales_target`,
                      Number(e.target.value)
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 3 }}>
                <TextField
                  label={t("createBillIssuer.startingPackageValue")}
                  type="number"
                  value={cs.starting_package_value}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.starting_package_value`,
                      Number(e.target.value)
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 3 }}>
                <TextField
                  label={t("createBillIssuer.libyanaCommissionPercentage")}
                  type="number"
                  value={cs.libyana_commission_percentage}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.libyana_commission_percentage`,
                      Number(e.target.value)
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 3 }}>
                <TextField
                  label={t("createBillIssuer.companyCommissionPercentage")}
                  type="number"
                  value={cs.company_commission_percentage}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.company_commission_percentage`,
                      Number(e.target.value)
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 3 }}>
                <TextField
                  label={t("createBillIssuer.becomCommissionPercentage")}
                  type="number"
                  value={cs.becom_commission_percentage}
                  onChange={(e) =>
                    setValue(
                      `commission_structures.${idx}.becom_commission_percentage`,
                      Number(e.target.value)
                    )
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 0.5 }}>
                <IconButton
                  color="error"
                  aria-label={t("createBillIssuer.removeCommission")}
                  onClick={() => handleRemoveCommission(idx)}
                  size="small"
                  disabled={commission_structures.length === 1}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Grid>
            </Grid>
          ))}
        </Grid>

        {/* Logo (file) */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
