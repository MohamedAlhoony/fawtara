"use client";
import React from "react";
import { useUser } from "@/lib/providers/UserProvider";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Box,
  Button,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import { useTranslations } from "next-intl";
function ProfilePage() {
  const { user } = useUser();
  const t = useTranslations("app");
  const [showPermissions, setShowPermissions] = React.useState(false);

  // Build permissions list from roles[].permissions[].title (unique)
  const permissions = React.useMemo(() => {
    const list =
      user?.roles?.flatMap((r) => r?.permissions?.map((p) => p.title) ?? []) ??
      [];
    return Array.from(new Set(list));
  }, [user]);

  return (
    <div>
      <Typography sx={{ mb: 4 }} variant="h5" gutterBottom>
        {t("profile.title")}
      </Typography>
      <Grid container spacing={2}>
        {/* User ID Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.userId")}
              </Typography>
              <Typography variant="body1">{user?.id}</Typography>
            </CardContent>
          </Card>
        </Grid>
        {/* Full Name Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.fullName")}
              </Typography>
              <Typography variant="body1">{user?.full_name}</Typography>
            </CardContent>
          </Card>
        </Grid>
        {/* Email Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.email")}
              </Typography>
              <Typography variant="body1">{user?.email}</Typography>
            </CardContent>
          </Card>
        </Grid>
        {/* Phone Number Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.phoneNumber")}
              </Typography>
              <Typography variant="body1">{user?.phone}</Typography>
            </CardContent>
          </Card>
        </Grid>
        {/* Role Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.role")}
              </Typography>
              <Typography variant="body1">
                {user?.roles?.length
                  ? user.roles.map((r) => r.title).join(", ")
                  : "-"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Permissions */}
        {/* {permissions.length > 0 && (
          <Grid size={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Typography variant="h6" gutterBottom sx={{ flexGrow: 1 }}>
                    {t("profile.permissions") || "Permissions"}
                  </Typography>
                  <Button
                    size="small"
                    variant="text"
                    onClick={() => setShowPermissions((v) => !v)}
                    startIcon={
                      showPermissions ? (
                        <ArrowDropDownIcon />
                      ) : (
                        <ArrowRightIcon />
                      )
                    }
                  >
                    {showPermissions
                      ? t("profile.hidePermissions") || "Hide"
                      : t("profile.showPermissions") || "Show"}
                  </Button>
                </Box>
                {showPermissions && (
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}
                  >
                    {permissions.map((perm) => (
                      <Chip key={perm} label={perm} size="small" />
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        )} */}
        {/* Bill Issuer Card */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t("profile.billIssuer") || "Bill Issuer"}
              </Typography>
              {user?.bill_issuer ? (
                <Box sx={{ pl: 1 }}>
                  <Typography variant="body2">
                    <strong>{t("profile.billIssuerId") || "ID"}:</strong>{" "}
                    {user.bill_issuer.id}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerNameAr") || "Name (AR)"}:
                    </strong>{" "}
                    {user.bill_issuer.name_ar}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerNameEn") || "Name (EN)"}:
                    </strong>{" "}
                    {user.bill_issuer.name_en}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerCategory") || "Category"}:
                    </strong>{" "}
                    {user.bill_issuer.category}
                  </Typography>
                  <Typography variant="body2">
                    <strong>{t("profile.billIssuerEmail") || "Email"}:</strong>{" "}
                    {user.bill_issuer.email}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerAuthorizedEmployee") ||
                        "Authorized Employee"}
                      :
                    </strong>{" "}
                    {user.bill_issuer.authorized_employee}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerAuthorizedPhone") ||
                        "Authorized Phone"}
                      :
                    </strong>{" "}
                    {user.bill_issuer.authorized_phone}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerCommissionType") ||
                        "Commission Type"}
                      :
                    </strong>{" "}
                    {t(
                      `profile.commission_Type.${user.bill_issuer.commission_type}`
                    )}
                  </Typography>
                  <Typography variant="body2">
                    <strong>
                      {t("profile.billIssuerCommissionValue") ||
                        "Commission Value"}
                      :
                    </strong>{" "}
                    {user.bill_issuer.commission_value}
                  </Typography>
                  {/* Add more fields as needed */}
                </Box>
              ) : (
                <Typography variant="body2">
                  {t("profile.noBillIssuer") || "-"}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  );
}

export default ProfilePage;
