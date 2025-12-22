"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Grid } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { createArea } from "@/lib/api";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";

type FormValues = {
  name: string;
};

function CreateAreaPage() {
  const router = useRouter();
  const locale = useLocale();
  const params = useParams();
  const cityId = params?.id as string;
  const t = useTranslations("app.createArea");

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => createArea(payload),
    onSuccess: () => {
      router.push(`/${locale}/cities/${cityId}/areas`);
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate({ name: data.name, cityId });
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
          loading={createMutation.isPending}
        >
          {t("createButton")}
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

export default CreateAreaPage;
