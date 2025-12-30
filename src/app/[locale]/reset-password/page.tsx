"use client";
import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  InputAdornment,
  IconButton,
  CircularProgress,
  FormGroup,
  FormControlLabel,
  styled,
  Switch,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { requestSendOTP, completeResetPassword } from "@/lib/api";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/providers/AuthProvider";
import Image from "next/image";
import LanguageSwitcherButton from "@/components/languageSwitcherButton";
import { useThemeMode } from "@/lib/providers/ThemeProvider";
import { phoneRegex } from "@/utils/helpers";

interface IResetForm {
  phoneNumber: string;
}
interface IOTPForm {
  otpCode: string;
  newPassword: string;
  confirmPassword: string;
}
const MaterialUISwitch = styled(Switch)(({ theme }) => ({
  width: 62,
  height: 34,
  padding: 7,
  "& .MuiSwitch-switchBase": {
    margin: 1,
    padding: 0,
    transform: "translateX(6px)",
    "&.Mui-checked": {
      color: "#fff",
      transform: "translateX(22px)",
      "& .MuiSwitch-thumb:before": {
        backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
          "#fff"
        )}" d="M4.2 2.5l-.7 1.8-1.8.7 1.8.7.7 1.8.6-1.8L6.7 5l-1.9-.7-.6-1.8zm15 8.3a6.7 6.7 0 11-6.6-6.6 5.8 5.8 0 006.6 6.6z"/></svg>')`,
      },
      "& + .MuiSwitch-track": {
        opacity: 1,
        backgroundColor: "#aab4be",
        ...theme.applyStyles("dark", {
          backgroundColor: "#8796A5",
        }),
      },
    },
  },
  "& .MuiSwitch-thumb": {
    backgroundColor: theme.palette.primary.main,
    width: 32,
    height: 32,
    "&::before": {
      content: "''",
      position: "absolute",
      width: "100%",
      height: "100%",
      left: 0,
      top: 0,
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center",
      backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
        "#fff"
      )}" d="M9.305 1.667V3.75h1.389V1.667h-1.39zm-4.707 1.95l-.982.982L5.09 6.072l.982-.982-1.473-1.473zm10.802 0L13.927 5.09l.982.982 1.473-1.473-.982-.982zM10 5.139a4.872 4.872 0 00-4.862 4.86A4.872 4.872 0 0010 14.862 4.872 4.872 0 0014.86 10 4.872 4.872 0 0010 5.139zm0 1.389A3.462 3.462 0 0113.471 10a3.462 3.462 0 01-3.473 3.472A3.462 3.462 0 016.527 10 3.462 3.462 0 0110 6.528zM1.665 9.305v1.39h2.083v-1.39H1.666zm14.583 0v1.39h2.084v-1.39h-2.084zM5.09 13.928L3.616 15.4l.982.982 1.473-1.473-.982-.982zm9.82 0l-.982.982 1.473 1.473.982-.982-1.473-1.473zM9.305 16.25v2.083h1.389V16.25h-1.39z"/></svg>')`,
    },
    ...theme.applyStyles("dark", {
      backgroundColor: "#363d6bff",
    }),
  },
  "& .MuiSwitch-track": {
    opacity: 1,
    backgroundColor: "#aab4be",
    borderRadius: 20 / 2,
    ...theme.applyStyles("dark", {
      backgroundColor: "#8796A5",
    }),
  },
}));
const ResetPasswordPage = () => {
  const t = useTranslations("app.resetPassword");
  const locale = useLocale();
  const router = useRouter();
  const { isAuthenticated, logout } = useAuth();
  const [step, setStep] = useState<"request" | "otp">("request");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpResent, setOtpResent] = useState(false);
  const [serverError, setServerError] = useState("");
  const { toggleColorMode, mode } = useThemeMode();

  // Step 1: Request OTP
  const {
    register: registerPhone,
    handleSubmit: handleSubmitPhone,
    formState: { errors: phoneErrors },
  } = useForm<IResetForm>({ defaultValues: { phoneNumber: "" } });

  const sendOTPMutation = useMutation({
    mutationFn: ({ phoneNumber }: { phoneNumber: string }) =>
      requestSendOTP({ phoneNumber: "+218" + phoneNumber }),
    onSuccess: (_, variables) => {
      setPhoneNumber(variables.phoneNumber);
      setStep("otp");
      setServerError("");
    },
    onError: (error: any) => {
      setServerError(
        error?.response?.data?.message || error.message || t("failedSendOtp")
      );
    },
  });

  // Step 2: Complete Reset
  const {
    register: registerOTP,
    handleSubmit: handleSubmitOTP,
    formState: { errors: otpErrors },
    watch,
    setError,
    clearErrors,
  } = useForm<IOTPForm>({
    defaultValues: { otpCode: "", newPassword: "", confirmPassword: "" },
  });

  const completeResetMutation = useMutation({
    mutationFn: ({
      otpCode,
      newPassword,
      confirmPassword,
    }: {
      otpCode: string;
      newPassword: string;
      confirmPassword: string;
    }) =>
      completeResetPassword({
        phone: "+218" + phoneNumber,
        otp: otpCode,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      }),
    onSuccess: () => {
      setServerError("");
      setStep("request");
      setPhoneNumber("");
      logout();
      router.push(`/${locale}/login`);
    },
    // onError: (error: any) => {
    //   setServerError(
    //     error?.response?.data?.message || error.message || t("failedReset")
    //   );
    // },
  });

  // // Resend OTP
  // const resendOTPMutation = useMutation({
  //   mutationFn: () => requestResendOTP({ phoneNumber }),
  //   onSuccess: () => {
  //     setOtpResent(true);
  //     setTimeout(() => setOtpResent(false), 2000);
  //   },
  //   onError: (error: any) => {
  //     setServerError(
  //       error?.response?.data?.message || error.message || t("failedResend")
  //     );
  //   },
  // });

  // Phone form submit
  const onSubmitPhone = (data: IResetForm) => {
    setServerError("");
    sendOTPMutation.mutate({ phoneNumber: data.phoneNumber });
  };

  // OTP form submit
  const onSubmitOTP = (data: IOTPForm) => {
    setServerError("");
    if (data.newPassword !== data.confirmPassword) {
      setError("confirmPassword", {
        type: "manual",
        message: t("confirmPasswordNotMatch"),
      });
      return;
    }
    completeResetMutation.mutate({
      otpCode: data.otpCode,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
    });
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        backgroundImage: "url(/images/innovated-bg.svg)", // from public folder
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
      }}
    >
      <Paper
        elevation={5}
        sx={{
          borderRadius: 2,
          width: "100%",
          maxWidth: "400px",
          px: 6,
          py: 6,
          boxSizing: "border-box",
        }}
      >
        <Image
          priority
          src="/images/logo.png"
          alt="logo"
          width={100}
          height={1}
          style={{
            // width: "90%",
            height: "auto",
            display: "block",
            margin: "0 auto",
          }}
        />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography
            variant="h5"
            sx={{ fontWeight: "700", marginY: 2 }}
            align="center"
          >
            {t("title")}
          </Typography>
          {serverError && (
            <Typography color="error" align="center" mb={2}>
              {serverError}
            </Typography>
          )}
          {step === "request" && (
            <form onSubmit={handleSubmitPhone(onSubmitPhone)}>
              <TextField
                label={t("phoneLabel")}
                placeholder="9X-XXXXXXX"
                fullWidth
                margin="normal"
                {...registerPhone("phoneNumber", {
                  required: t("phoneRequired"),
                  pattern: {
                    value: phoneRegex,
                    message: t("phoneInvalid"),
                  },
                })}
                error={!!phoneErrors.phoneNumber}
                helperText={phoneErrors.phoneNumber?.message}
                disabled={sendOTPMutation.isPending}
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                sx={{ mt: 2 }}
                disabled={sendOTPMutation.isPending}
                loading={sendOTPMutation.isPending}
              >
                {t("requestOtp")}
              </Button>
            </form>
          )}
          {step === "otp" && (
            <form onSubmit={handleSubmitOTP(onSubmitOTP)}>
              <Typography align="center" mb={2}>
                <span
                  dangerouslySetInnerHTML={{
                    __html: t.raw("otpSentTo").replace("{phone}", phoneNumber),
                  }}
                />
              </Typography>
              <TextField
                label={t("otpLabel")}
                fullWidth
                margin="normal"
                {...registerOTP("otpCode", {
                  required: t("otpRequired"),
                  minLength: { value: 4, message: t("otpMinLength") },
                })}
                error={!!otpErrors.otpCode}
                helperText={otpErrors.otpCode?.message}
                disabled={completeResetMutation.isPending}
              />
              <TextField
                label={t("newPasswordLabel")}
                fullWidth
                margin="normal"
                type={showPassword ? "text" : "password"}
                {...registerOTP("newPassword", {
                  required: t("newPasswordRequired"),
                  minLength: { value: 6, message: t("newPasswordMinLength") },
                })}
                error={!!otpErrors.newPassword}
                helperText={otpErrors.newPassword?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                disabled={completeResetMutation.isPending}
              />
              <TextField
                label={t("confirmPasswordLabel")}
                fullWidth
                margin="normal"
                type={showConfirmPassword ? "text" : "password"}
                {...registerOTP("confirmPassword", {
                  required: t("confirmPasswordRequired"),
                  validate: (val) =>
                    val === watch("newPassword") ||
                    t("confirmPasswordNotMatch"),
                })}
                error={!!otpErrors.confirmPassword}
                helperText={otpErrors.confirmPassword?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        edge="end"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                disabled={completeResetMutation.isPending}
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                sx={{ mt: 2 }}
                disabled={completeResetMutation.isPending}
                loading={completeResetMutation.isPending}
              >
                {t("resetButton")}
              </Button>
              {/* <Button
                variant="text"
                color="secondary"
                fullWidth
                sx={{ mt: 1 }}
                onClick={() => resendOTPMutation.mutate()}
                disabled={resendOTPMutation.isPending}
              >
                {resendOTPMutation.isPending
                  ? t("resending")
                  : otpResent
                  ? t("otpResent")
                  : t("resendOtp")}
              </Button> */}
              <Button
                variant="text"
                color="inherit"
                fullWidth
                sx={{ mt: 1 }}
                onClick={() => {
                  setStep("request");
                  setPhoneNumber("");
                  setServerError("");
                }}
              >
                {t("back")}
              </Button>
            </form>
          )}
        </Box>
        <FormGroup row={true} sx={{ mt: 4 }}>
          <FormControlLabel control={<LanguageSwitcherButton />} label="" />
          <FormControlLabel
            control={
              <MaterialUISwitch
                checked={mode === "light" ? false : true}
                onChange={() => {
                  toggleColorMode();
                }}
              />
            }
            label=""
          />
        </FormGroup>
        <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
          {isAuthenticated ? (
            <Button
              variant="text"
              color="primary"
              onClick={() => router.push(`/${locale}/profile`)}
            >
              {t("goToProfile") || "Go to Profile"}
            </Button>
          ) : (
            <Button
              variant="text"
              color="primary"
              onClick={() => router.push(`/${locale}/login`)}
            >
              {t("goToLogin") || "Go to Login"}
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default ResetPasswordPage;
