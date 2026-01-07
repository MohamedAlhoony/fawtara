"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Grid, CircularProgress } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { updateActivityType, getActivityList } from "@/lib/api";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "use-intl";
import { PermissionGuard } from "@/components/PermissionGuard";

type FormValues = {
  name: string;
};

function UpdateActivityTypePage() {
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

  // Fetch current activity type by id
  const { data, isLoading } = useQuery({
    queryKey: ["activityType", id],
    queryFn: async () => {
      const res = await getActivityList({ page: 1, limit: 10000 });
      const found = res?.data?.data?.data?.find(
        (a: any) => String(a.id) === String(id)
      );
      return found;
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
      updateActivityType({ name: payload.name, id }),
    onSuccess: () => {
      router.push(`/${locale}/activityTypes`);
    },
  });

  const onSubmit = (form: FormValues) => {
    updateMutation.mutate({ name: form.name });
  };

  return (
    <PermissionGuard permission="user_access">
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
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
          <h2>{t("updateActivityType.title")}</h2>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Controller
                name="name"
                control={control}
                rules={{
                  required: t("updateActivityType.messages.nameIsRequired"),
                  minLength: {
                    value: 3,
                    message: t("updateActivityType.messages.nameMinLength"),
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ""}
                    label={t("updateActivityType.name")}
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
              {t("updateActivityType.updateButton")}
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
      )}
    </PermissionGuard>
  );
}

export default UpdateActivityTypePage;
