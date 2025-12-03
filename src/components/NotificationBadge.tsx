"use client";

import React, { useState } from "react";
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  ListItemText,
  Typography,
  Box,
  Divider,
  Button,
  CircularProgress,
  ListItemIcon,
  Chip,
} from "@mui/material";
import {
  Notifications as NotificationsIcon,
  ReportProblem,
  ContactSupport,
  CheckCircle,
  Email,
  Phone,
  Person,
  ShoppingCart,
  Inventory2,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyUnreadNotifications,
  markMyNotificationAsRead,
  markAllMyNotificationsAsRead,
} from "@/lib/api";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "use-intl";
import { formatDate } from "@/utils/helpers";

export default function NotificationBadge() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("app");
  const queryClient = useQueryClient();

  // Fetch unread notifications using the new API
  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ["myUnreadNotifications"],
    queryFn: () => getMyUnreadNotifications(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const notifications = notificationsData?.data?.data?.notifications || [];
  const unreadCount =
    notificationsData?.data?.data?.unreadCount ||
    notifications.filter((n: any) => !n.isRead).length;

  // Mutation to mark notification as read
  const markNotificationReadMutation = useMutation({
    mutationFn: ({ notificationId }: { notificationId: string }) =>
      markMyNotificationAsRead({ notificationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myUnreadNotifications"] });
    },
  });

  // Mutation to mark all as read
  const markAllReadMutation = useMutation({
    mutationFn: () => markAllMyNotificationsAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myUnreadNotifications"] });
      handleClose();
    },
  });

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = async (notification: any) => {
    // Mark notification as read only if it's not already read
    if (!notification.isRead) {
      await markNotificationReadMutation.mutateAsync({
        notificationId: notification.notificationId,
      });
    }

    // Navigate based on action URL or type
    if (notification.actionUrl) {
      router.push(`/${locale}${notification.actionUrl}`);
    } else if (notification.type === "COMPLAINT") {
      router.push(`/${locale}/card-purchase-complaints/${notification.id}`);
    } else if (notification.type === "CONTACT_US") {
      router.push(`/${locale}/contact-us/${notification.id}`);
    }

    handleClose();
  };

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  const open = Boolean(anchorEl);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "warning";
      case "IN_PROGRESS":
        return "info";
      case "RESOLVED":
        return "success";
      case "CLOSED":
        return "default";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    const statusMap: { [key: string]: { ar: string; en: string } } = {
      PENDING: { ar: "قيد الانتظار", en: "Pending" },
      IN_PROGRESS: { ar: "قيد المعالجة", en: "In Progress" },
      RESOLVED: { ar: "تم الحل", en: "Resolved" },
      CLOSED: { ar: "مغلق", en: "Closed" },
    };
    return locale === "ar" ? statusMap[status]?.ar : statusMap[status]?.en;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "COMPLAINT":
        return <ReportProblem color="warning" />;
      case "CONTACT_US":
        return <ContactSupport color="info" />;
      case "PURCHASE_REQUEST":
      case "PURCHASE_REQUEST_STATUS_CHANGE":
        return <ShoppingCart color="primary" />;
      case "OUT_OF_STOCK":
        return <Inventory2 color="error" />;
      default:
        return <ContactSupport color="info" />;
    }
  };

  const getNotificationTitle = (type: string) => {
    switch (type) {
      case "COMPLAINT":
        return t("notifications.newComplaint");
      case "CONTACT_US":
        return t("notifications.newContactMessage");
      case "PURCHASE_REQUEST":
        return t("notifications.newPurchaseRequest");
      case "PURCHASE_REQUEST_STATUS_CHANGE":
        return t("notifications.purchaseRequestStatusUpdate");
      case "OUT_OF_STOCK":
        return t("notifications.productOutOfStock");
      default:
        return t("notifications.newContactMessage");
    }
  };

  return (
    <>
      <IconButton color="inherit" onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            maxHeight: 500,
            width: 400,
            maxWidth: "90vw",
          },
        }}
      >
        <Box sx={{ p: 2, pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            {t("notifications.title")}
          </Typography>
        </Box>
        <Divider />

        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
            <CircularProgress size={24} />
          </Box>
        ) : notifications.length === 0 ? (
          <MenuItem disabled>
            <ListItemText primary={t("notifications.noNewNotifications")} />
          </MenuItem>
        ) : (
          [
            notifications.map((notification: any) => (
              <MenuItem
                key={`${notification.type}-${notification.id}`}
                onClick={() => handleNotificationClick(notification)}
                sx={{
                  whiteSpace: "normal",
                  py: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  opacity: notification.isRead ? 0.6 : 1,
                  backgroundColor: notification.isRead
                    ? "action.hover"
                    : "background.paper",
                }}
              >
                <ListItemIcon>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  disableTypography
                  primary={
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        {getNotificationTitle(notification.type)}
                      </Typography>
                      {notification.metadata?.status && (
                        <Chip
                          label={getStatusLabel(notification.metadata.status)}
                          size="small"
                          color={
                            getStatusColor(notification.metadata.status) as any
                          }
                          sx={{ height: 20, fontSize: "0.7rem" }}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      {/* Complaint specific info */}
                      {notification.type === "COMPLAINT" && (
                        <>
                          {notification.metadata?.email && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Email sx={{ fontSize: 14 }} />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {notification.metadata.email}
                              </Typography>
                            </Box>
                          )}
                          {notification.metadata?.phoneNumber && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Phone sx={{ fontSize: 14 }} />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {notification.metadata.phoneNumber}
                              </Typography>
                            </Box>
                          )}
                        </>
                      )}

                      {/* Contact Us specific info */}
                      {notification.type === "CONTACT_US" && (
                        <>
                          {notification.metadata?.name && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Person sx={{ fontSize: 14 }} />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {notification.metadata.name}
                              </Typography>
                            </Box>
                          )}
                          {notification.metadata?.phoneNumber && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Phone sx={{ fontSize: 14 }} />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {notification.metadata.phoneNumber}
                              </Typography>
                            </Box>
                          )}
                        </>
                      )}

                      {/* Purchase Request specific info */}
                      {(notification.type === "PURCHASE_REQUEST" ||
                        notification.type ===
                          "PURCHASE_REQUEST_STATUS_CHANGE") && (
                        <>
                          {notification.metadata?.name && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontWeight: "bold" }}
                              >
                                {notification.metadata.name}
                              </Typography>
                            </Box>
                          )}
                          {notification.metadata?.requesterName && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Person sx={{ fontSize: 14 }} />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {notification.metadata.requesterName}
                              </Typography>
                            </Box>
                          )}
                        </>
                      )}

                      {/* Out of Stock specific info */}
                      {notification.type === "OUT_OF_STOCK" && (
                        <>
                          {notification.metadata?.productName && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontWeight: "bold" }}
                              >
                                {locale === "ar"
                                  ? notification.metadata.productName
                                  : notification.metadata.productNameEn}
                              </Typography>
                            </Box>
                          )}
                          {notification.metadata?.brandName && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("notifications.brand")}:{" "}
                                {locale === "ar"
                                  ? notification.metadata.brandName
                                  : notification.metadata.brandNameEn}
                              </Typography>
                            </Box>
                          )}
                          {notification.metadata?.previousStock !==
                            undefined && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.3,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("notifications.previousStock")}:{" "}
                                {notification.metadata.previousStock}
                              </Typography>
                            </Box>
                          )}
                        </>
                      )}

                      {/* Message preview */}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "block",
                          mt: 0.5,
                          fontStyle: "italic",
                        }}
                      >
                        {notification.message?.substring(0, 80)}
                        {notification.message?.length > 80 ? "..." : ""}
                      </Typography>

                      {/* Timestamp */}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mt: 0.5, fontSize: "0.65rem" }}
                      >
                        {formatDate(notification.createdAt, locale)}
                      </Typography>
                    </Box>
                  }
                />
              </MenuItem>
            )),
            <Divider key="divider-end" />,
            <Box
              key="mark-all-wrapper"
              sx={{ p: 1, display: "flex", justifyContent: "center" }}
            >
              <Button
                size="small"
                startIcon={
                  markAllReadMutation.isPending ? (
                    <CircularProgress size={16} />
                  ) : (
                    <CheckCircle />
                  )
                }
                onClick={handleMarkAllRead}
                disabled={markAllReadMutation.isPending}
              >
                {t("notifications.markAllAsRead")}
              </Button>
            </Box>,
          ]
        )}
      </Menu>
    </>
  );
}
