"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Grid } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { createActivityType } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";

type FormValues = {
  name: string;
};

function CreateActivityTypePage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");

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
    mutationFn: (payload: any) => createActivityType(payload),
    onSuccess: () => {
      router.push(`/${locale}/activityTypes`);
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate({ name: data.name });
  };

  return (
    <PermissionGuard permission="activity_type_create">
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
        <h2>{t("createActivityType.title")}</h2>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Controller
              name="name"
              control={control}
              rules={{
                required: t("createActivityType.messages.nameIsRequired"),
                minLength: {
                  value: 3,
                  message: t("createActivityType.messages.nameMinLength"),
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label={t("createActivityType.name")}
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
            {t("createActivityType.createButton")}
          </Button>
          <Button
            type="button"
            variant="outlined"
            color="secondary"
            sx={{ ml: 2 }}
            onClick={() => router.push(`/${locale}/activityTypes`)}
          >
            {t("common.cancel", { defaultValue: "Cancel" })}
          </Button>
        </Box>
      </Box>
    </PermissionGuard>
  );
}

export default CreateActivityTypePage;
