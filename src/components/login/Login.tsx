"use client";
import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Box,
  Button,
  TextField,
  Typography,
  Switch,
  FormControlLabel,
  Paper,
  IconButton,
  InputAdornment,
  FormGroup,
  styled,
  useTheme,
} from "@mui/material";
import { useRouter } from "next/navigation";
import LanguageSwitcherButton from "../languageSwitcherButton";
import { useLocale, useTranslations } from "next-intl";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import Image from "next/image";
import { useThemeMode } from "@/lib/providers/ThemeProvider";
import { useMutation } from "@tanstack/react-query";
import { login } from "@/lib/api";
import { useAuth } from "@/lib/providers/AuthProvider";
import { emailRegex, phoneRegex } from "@/utils/helpers";
import ReCAPTCHA from "react-google-recaptcha";
import { toast } from "react-toastify";

interface IFormInput {
  phone: string;
  password: string;
}

export const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    defaultValues: {
      phone: "", // Set initial value for phone /0926842304
      password: "", // Set initial value for password /Admin@123
    },
  });
  const router = useRouter();
  const { login: setLoggedIn } = useAuth();
  const locale = useLocale();
  // const recaptchaRef = useRef<ReCAPTCHA>(null);
  // const [recaptchaError, setRecaptchaError] = useState<string>("");
  // const [recaptchaValue, setRecaptchaValue] = useState<string | null>(null);

  // Warn if reCAPTCHA site key is missing
  // useEffect(() => {
  //   if (!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
  //     console.error(
  //       "NEXT_PUBLIC_RECAPTCHA_SITE_KEY is not configured in environment variables"
  //     );
  //   }
  // }, []);

  // const router = useRouter();
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      const expiresIn = 3 * 24 * 60 * 60; // seconds
      setLoggedIn(data.data.token, expiresIn);
      router.push(`/${locale}/`); // Redirect to dashboard after successful login
      toast.success(t("login.messages.loggedinSuccessfully"));
      // toast.success(data.data.message);
    },
    onError: (error: any) => {
      // Reset reCAPTCHA on error since tokens are single-use
      // User must complete reCAPTCHA again after failed login attempt
      // if (recaptchaRef.current) {
      //   recaptchaRef.current.reset();
      // }
      // setRecaptchaValue(null);
      // if (error?.response?.data?.message) {
      //   toast.error(error.response.data.message);
      // } else {
      //   toast.error(error.message);
      // }
    },
  });

  const onSubmit = (data: IFormInput) => {
    //  Validate reCAPTCHA
    // if (!recaptchaValue) {
    //   setRecaptchaError("Please complete the reCAPTCHA verification");
    //   return;
    // }
    // setRecaptchaError("");
    mutation.mutate({
      phoneNumber: data.phone,
      password: data.password,
      // recaptchaToken: recaptchaValue,
    });
  };
  const t = useTranslations("app");
  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const { toggleColorMode, mode } = useThemeMode();

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%", // full viewport height
        backgroundImage: "url(/images/innovated-bg.svg)", // from public folder
        backgroundSize: "cover", // scale image to cover box
        backgroundPosition: "center", // center the image
        backgroundRepeat: "no-repeat", // prevent tiling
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
          maxWidth: "750px",
          px: 6,
          py: 6,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "row-reverse",
        }}
      >
        <Box
          sx={{
            pl: 4,
            borderLeft: "1px solid #ccc",
            marginLeft: 6,
            width: 200,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            "@media (max-width: 600px)": { display: "none" },
          }}
        >
          <img
            src="/images/becom.png" // from public/images
            alt="company logo"
            width={"220%"} // fixed width
            style={{
              // width: "90px",
              height: "auto",
              display: "block",
              margin: "0 auto",
              transform: "rotate(270deg)",
            }} // responsive width
          />
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Image
            priority
            src="/images/logo.png" // from public/images
            alt="logo"
            width={400} // fixed width
            height={1} // required, but will be overridden
            style={{
              width: "90px",
              height: "auto",
              display: "block",
              margin: "0 auto",
            }} // responsive width
          />
          <Box
            onSubmit={handleSubmit(onSubmit)}
            component="form"
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: "700", marginY: 2 }}
              align="center"
            >
              {t("login.invoicingSystem")}
            </Typography>
            <TextField
              placeholder=""
              {...register("phone", {
                required: "البريد الالكتروني مطلوب", // Email is required
                pattern: {
                  value: emailRegex, // Regex for email validation
                  message: "البريد الالكتروني غير صحيح", // Error message
                },
              })}
              label={t("login.username")}
              variant="outlined"
              fullWidth
              required
            />
            {errors.phone && (
              <Typography color="error" variant="caption">
                {errors.phone.message}
              </Typography>
            )}
            <TextField
              {...register("password", { required: "كلمة السر مطلوبة" })}
              label={t("login.password")}
              type={showPassword ? "text" : "password"}
              variant="outlined"
              fullWidth
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      aria-label="toggle password visibility"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {errors.password && (
              <Typography color="error" variant="caption">
                {errors.password.message}
              </Typography>
            )}
            {/* <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
              onChange={(value) => {
                setRecaptchaValue(value);
                setRecaptchaError("");
              }}
            />
          </Box>
          {recaptchaError && (
            <Typography color="error" variant="caption" align="center">
              {recaptchaError}
            </Typography>
          )} */}
            <Button
              loading={mutation.isPending}
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
            >
              {t("login.loginButton")}
            </Button>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
            <Button
              onClick={() => router.push(`/${locale}/reset-password`)}
              variant="text"
            >
              {t("login.forgotPassword")}
            </Button>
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
        </Box>
      </Paper>
    </Box>
  );
};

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
      backgroundColor: "#004bc4",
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
