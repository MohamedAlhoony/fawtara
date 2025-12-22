"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Grid, CircularProgress } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { updateCity, getCityById } from "@/lib/api";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";

type FormValues = {
  name: string;
};

function UpdateCityPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");
  const params = useParams();
  const id = params?.id as string;

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
    },
  });

  // Fetch current city by id
  const { data, isLoading } = useQuery({
    queryKey: ["city", id],
    queryFn: async () => {
      const res = await getCityById({ cityId: id });
      return res?.data?.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (data) {
      reset({ name: data.name || "" });
    }
  }, [data, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) =>
      updateCity({ name: payload.name, cityId: id }),
    onSuccess: () => {
      router.push(`/${locale}/cities`);
    },
  });

  const onSubmit = (form: FormValues) => {
    updateMutation.mutate({ name: form.name });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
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
      <h2>{t("updateCity.title")}</h2>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("updateCity.messages.nameIsRequired"),
              minLength: {
                value: 3,
                message: t("updateCity.messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ""}
                label={t("updateCity.name")}
                variant="outlined"
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>
      </Grid>
      <Box mt={2}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          loading={updateMutation.isPending}
          disabled={updateMutation.isPending}
        >
          {t("updateCity.updateButton")}
        </Button>
        <Button
          type="button"
          variant="outlined"
          color="secondary"
          sx={{ ml: 2 }}
          onClick={() => router.push(`/${locale}/cities`)}
        >
          {t("common.cancel", { defaultValue: "Cancel" })}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateCityPage;
