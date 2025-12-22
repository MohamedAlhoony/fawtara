"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Grid, CircularProgress } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { updateArea, getCityAreas } from "@/lib/api";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";

type FormValues = {
  name: string;
};

function UpdateAreaPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app.updateArea");
  const params = useParams();
  const cityId = params?.id as string;
  const areaId = params?.["c-id"] as string; // areaId from route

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

  // Fetch current area by id
  const { data, isLoading } = useQuery({
    queryKey: ["area", areaId],
    queryFn: async () => {
      // getCityAreas returns all areas for the city, so find the area by id
      const res = await getCityAreas({ cityId });
      const area = res?.data?.data?.find(
        (a: any) => String(a.id) === String(areaId)
      );
      return area;
    },
    enabled: !!cityId && !!areaId,
  });

  useEffect(() => {
    if (data) {
      reset({ name: data.name || "" });
    }
  }, [data, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) => updateArea({ name: payload.name, areaId }),
    onSuccess: () => {
      router.push(`/${locale}/cities/${cityId}/areas`);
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
      <h2>{t("title")}</h2>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="name"
            control={control}
            rules={{
              required: t("messages.nameIsRequired"),
              minLength: {
                value: 3,
                message: t("messages.nameMinLength"),
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ""}
                label={t("name")}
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
          {t("updateButton")}
        </Button>
        <Button
          type="button"
          variant="outlined"
          color="secondary"
          sx={{ ml: 2 }}
          onClick={() => router.push(`/${locale}/cities/${cityId}/areas`)}
        >
          {t("cancel", { defaultValue: "Cancel" })}
        </Button>
      </Box>
    </Box>
  );
}

export default UpdateAreaPage;
