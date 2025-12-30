"use client";

import React, { useEffect, useState } from "react";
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
import {
  getAreasList,
  getBranchById,
  getCitiesList,
  updateBillIssuerBranch,
} from "@/lib/api";
// import { PermissionGuard } from "@/components/PermissionGuard";
// import { FrontendPermissions } from "@/lib/constants/permissions";

// same shape as create page
type UpdateBranchFormValues = {
  name: string;
  address: string;
  longitude: string;
  latitude: string;
  cityId: string;
  areaId: string;
};

type City = { id: number; name: string };
type Area = { id: number; name: string };

function UpdateBillIssuerBranchPage() {
  const router = useRouter();
  const params = useParams<{ id: string; locale: string; branchId: string }>();
  const billIssuerId = params.id;
  const branchId = params.branchId;
  const locale = useLocale();
  const t = useTranslations("app.updateBillIssuerBranch");

  const {
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UpdateBranchFormValues>({
    defaultValues: {
      name: "",
      address: "",
      longitude: "",
      latitude: "",
      cityId: "",
      areaId: "",
    },
  });

  const selectedCityId = watch("cityId");

  // cities
  const { data: citiesRes, isLoading: loadingCities } = useQuery({
    queryKey: ["cities"],
    queryFn: () => getCitiesList({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });
  const cities: City[] = citiesRes?.data?.data?.data ?? [];

  // branch details
  const { data: branchRes, isLoading: loadingBranch } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => getBranchById({ branchId }),
    enabled: !!branchId,
  });

  // areas depend on city
  const [areas, setAreas] = useState<Area[]>([]);
  const [loadingAreas, setLoadingAreas] = useState(false);

  // when city changes, load areas
  useEffect(() => {
    if (!selectedCityId) {
      setAreas([]);
      return;
    }
    setLoadingAreas(true);
    getAreasList({ cityId: selectedCityId, page: 1, limit: 100 })
      .then((res) => {
        setAreas(res?.data?.data ?? []);
      })
      .finally(() => setLoadingAreas(false));
  }, [selectedCityId]);

  // when branch data arrives, fill the form
  useEffect(() => {
    const branch = branchRes?.data?.data;
    if (!branch) return;

    setValue("name", branch.name ?? "");
    setValue("address", branch.address ?? "");
    setValue("longitude", String(branch.longitude ?? ""));
    setValue("latitude", String(branch.latitude ?? ""));
    setValue("cityId", branch.city_id ? String(branch.city_id) : "");
    setValue("areaId", branch.area_id ? String(branch.area_id) : "");
  }, [branchRes, setValue]);

  const mutation = useMutation({
    mutationFn: (payload: UpdateBranchFormValues) =>
      updateBillIssuerBranch({
        branchId,
        billIssuerId,
        name: payload.name,
        address: payload.address,
        longitude: Number(payload.longitude),
        latitude: Number(payload.latitude),
        cityId: payload.cityId,
        areaId: payload.areaId,
      }),
    onSuccess: (res) => {
      router.push(`/${locale}/bill-issuers/${billIssuerId}/branches`);
    },
  });

  const onSubmit = (data: UpdateBranchFormValues) => {
    mutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/${locale}/bill-issuers/${billIssuerId}/branches`);
  };

  if (loadingBranch) {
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
        {t("title")}
      </Typography>

      <Grid container spacing={2}>
        {/* Name */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("messages.nameIsRequired"),
              minLength: {
                value: 3, // match create page
                message: t("messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("name")}
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>

        {/* Address */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="address"
            control={control}
            rules={{
              required: t("messages.addressIsRequired"),
              minLength: {
                value: 5, // match create page
                message: t("messages.addressMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("address")}
                fullWidth
                error={!!errors.address}
                helperText={errors.address?.message}
              />
            )}
          />
        </Grid>

        {/* City */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="cityId"
            control={control}
            rules={{ required: t("messages.cityIsRequired") }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("city")}
                fullWidth
                disabled={loadingCities}
                error={!!errors.cityId}
                helperText={errors.cityId?.message}
              >
                {cities.map((city) => (
                  <MenuItem key={city.id} value={String(city.id)}>
                    {city.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>

        {/* Area */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="areaId"
            control={control}
            rules={{ required: t("messages.areaIsRequired") }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t("area")}
                fullWidth
                disabled={loadingAreas || !selectedCityId}
                error={!!errors.areaId}
                helperText={errors.areaId?.message}
                InputProps={{
                  endAdornment: loadingAreas ? (
                    <CircularProgress size={20} />
                  ) : null,
                }}
              >
                {areas.map((area) => (
                  <MenuItem key={area.id} value={String(area.id)}>
                    {area.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>

        {/* Location Header */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle1">{t("location")}</Typography>
        </Grid>

        {/* Location (Longitude & Latitude) */}
        <Grid size={{ xs: 12 }}>
          <Box display="flex" gap={2}>
            {/* Longitude */}
            <Controller
              name="longitude"
              control={control}
              rules={{
                // required: t("messages.longitudeIsRequired"),
                validate: (v) =>
                  !isNaN(Number(v)) || (t("messages.invalidLongitude") as any),
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t("longitude")}
                  fullWidth
                  error={!!errors.longitude}
                  helperText={errors.longitude?.message}
                />
              )}
            />

            {/* Latitude */}
            <Controller
              name="latitude"
              control={control}
              rules={{
                // required: t("messages.latitudeIsRequired"),
                validate: (v) =>
                  !isNaN(Number(v)) || (t("messages.invalidLatitude") as any),
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t("latitude")}
                  fullWidth
                  error={!!errors.latitude}
                  helperText={errors.latitude?.message}
                />
              )}
            />
          </Box>
        </Grid>
      </Grid>

      <Box mt={2} display="flex" gap={2}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={mutation.isPending}
        >
          {t("updateButton")}
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          {t("cancel")}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateBillIssuerBranchPage;
