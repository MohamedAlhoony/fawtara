"use client";

import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Menu,
  MenuItem,
  Avatar,
  Button,
  Collapse,
} from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import {
  Brightness4,
  Brightness7,
  Menu as MenuIcon,
  Home,
  Settings,
  Info,
  AccountCircle,
  ArrowDropDown,
  ArrowDropDownCircle,
  MoreVert,
  Logout as LogoutIcon,
  Person,
  Group,
  PersonAdd,
  ExpandLess,
  ExpandMore,
  Security,
  Add,
  VpnKey,
  Map,
  LocationCity,
  Pin,
  Input,
  Room,
  Category,
  Downloading,
  CurrencyExchange,
  Paid,
  ContentCut,
  CreditCard,
  Redeem,
  CardGiftcard,
  ShoppingCart,
  HourglassEmpty,
  ReceiptLong,
  Tune,
  PlayArrow,
  SmartDisplay,
  Inventory2,
  Inventory,
  InventoryRounded,
  Inventory2Outlined,
  InventoryTwoTone,
  PeopleAlt,
  GroupWork,
  Event,
  LockReset,
  PointOfSale,
  CategoryRounded,
  Notifications,
  NotificationAdd,
  ScheduleSend,
  Remove,
  Money,
  AccountBalance,
  RedeemSharp,
  AttachMoney,
  AccountBalanceWallet,
  HowToReg,
  Extension,
  Timelapse,
  Warehouse,
  ReportProblem,
  Assessment,
  FlashOn,
  BusinessOutlined,
  AddBusinessOutlined,
  People,
  LocalActivity,
  TuneOutlined,
  Assignment,
  FactCheck,
} from "@mui/icons-material";
import { useAuth } from "@/lib/providers/AuthProvider";
import { useTheme } from "@mui/material/styles"; // Import useTheme to access the theme
import { useThemeMode } from "@/lib/providers/ThemeProvider";
import { useLocale, useTranslations } from "use-intl";
import Image from "next/image";
import LanguageSwitcher from "@/components/languageSwitcherButton";
import { toast } from "react-toastify";
import { useUser } from "@/lib/providers/UserProvider";
import { FrontendPermissions } from "@/lib/constants/permissions";
import { PermissionGuard } from "@/components/PermissionGuard";
// import { useMaintenanceStatus } from "@/hooks/useMaintenanceStatus";
import { useInactivity } from "@/hooks/useInactivity";

const drawerWidth = 240;

function Layout({ children }: { children: React.ReactNode }) {
  const [openSectionIndex, setOpenSectionIndex] = useState<number | null>(null); // State to track the open section
  // const { workInProgress, isLoading } = useMaintenanceStatus(30000); // Check every 30 seconds
  const { isInactive, unlock } = useInactivity();

  const handleToggle = (index: number) => {
    setOpenSectionIndex(openSectionIndex === index ? null : index); // Toggle the section
  };
  const { user, hasPermission } = useUser();
  const t = useTranslations("app"); // Use translations for layout strings

  const sideBarList = React.useMemo(() => {
    const billIssuersSubItems = [
      {
        title: t("dashboard.billIssuers"),
        icon: (color: any) => <BusinessOutlined color={color} />,
        url: "/bill-issuers",
        // legacy: routes.billIssuers.allowedPermissions => ["bill_issuer_access"]
        visible: hasPermission("bill_issuer_access"),
      },
      {
        title: t("dashboard.newBillIssuer"),
        icon: (color: any) => <AddBusinessOutlined color={color} />,
        url: "/bill-issuers/create",
        // legacy: routes.createNewBillIssuer.allowedPermissions => ["bill_issuer_create"]
        visible: hasPermission("bill_issuer_create"),
      },
    ];

    const invoicesSubItems = [
      {
        title: t("dashboard.invoices"),
        icon: (color: any) => <ReceiptLong color={color} />,
        url: "/invoices",
        // legacy: routes.invoices.allowedPermissions => ["invoice_payment_orders_not_gecol_access"]
        visible: hasPermission("invoice_payment_orders_not_gecol_access"),
      },
      {
        title: t("dashboard.newInvoice"),
        icon: (color: any) => <Add color={color} />,
        url: "/invoices/create",
        // legacy: routes.createNewInvoice.allowedPermissions => ["invoice_payment_order_create"]
        visible: hasPermission("invoice_payment_order_create"),
      },
    ];

    const customersSubItems = [
      {
        title: t("dashboard.customers"),
        icon: (color: any) => <PeopleAlt color={color} />,
        url: "/customers",
        // legacy: routes.customers.allowedPermissions => ["customer_show"]
        visible: hasPermission("customer_show"),
      },
      {
        title: t("dashboard.newCustomer"),
        icon: (color: any) => <PersonAdd color={color} />,
        url: "/customers/create",
        // legacy: routes.createNewCustomer.allowedPermissions => ["customer_create"]
        visible: hasPermission("customer_create"),
      },
    ];

    const electricitySubItems = [
      {
        title: t("dashboard.bills"),
        icon: (color: any) => <Paid color={color} />,
        url: "/gecol/invoices",
        // legacy: routes.gecolInvoices.allowedPermissions => ["gecol_invoices_access"]
        visible: hasPermission("gecol_invoices_access"),
      },
      {
        title: t("dashboard.meterReadings"),
        icon: (color: any) => <Assessment color={color} />,
        url: "/gecol/tokenInfos",
        // legacy: routes.gecolTokenInfos.allowedPermissions => ["gecol_token_info_access"]
        visible: hasPermission("gecol_token_info_access"),
      },
    ];

    const usersManagementSubItems = [
      {
        title: t("dashboard.users"),
        icon: (color: any) => <People color={color} />,
        url: "/users",
        // legacy: routes.userManagement.allowedPermissions => ["user_access"]
        visible: hasPermission("user_access"),
      },
      {
        title: t("dashboard.roles"),
        icon: (color: any) => <Security color={color} />,
        url: "/roles",
        // legacy: routes.roles.allowedPermissions => ["role_access"]
        visible: hasPermission("role_access"),
      },
    ];

    const settingsSubItems = [
      {
        title: t("dashboard.activityTypes"),
        icon: (color: any) => <Assignment color={color} />,
        url: "/activityTypes",
        // legacy: routes.activityTypes.allowedPermissions => ["activity_type_show"]
        visible: hasPermission("activity_type_show"),
      },
      {
        title: t("dashboard.cities"),
        icon: (color: any) => <LocationCity color={color} />,
        url: "/cities",
        // legacy: routes.cities.allowedPermissions => ["city_access"]
        visible: hasPermission("city_access"),
      },
      {
        title: t("dashboard.auditLogs"),
        icon: (color: any) => <FactCheck color={color} />,
        url: "/auditLogs",
        // legacy: routes.auditLogs.allowedPermissions => ["audit_log_access", "audit_log_show"]
        visible:
          hasPermission("audit_log_access") || hasPermission("audit_log_show"),
      },
      {
        title: t("dashboard.paymentMethods"),
        icon: (color: any) => <CreditCard color={color} />,
        url: "/payment-methods",
        // legacy: routes.paymentMethods.allowedPermissions => ["payment_method_access"]
        visible: hasPermission("payment_method_access"),
      },
    ];

    const reportsSubItems = [
      {
        title: t("dashboard.reportInvoices"),
        icon: (color: any) => <ReceiptLong color={color} />,
        url: "/reports/invoices",
        // legacy: routes.invoicesInReports.allowedPermissions => ["reports_of_invoices_access"]
        visible: hasPermission("reports_of_invoices_access"),
      },
      {
        title: t("dashboard.settlements"),
        icon: (color: any) => <AttachMoney color={color} />,
        url: "/reports/settlements",
        // legacy: routes.settlements.allowedPermissions => ["settlement_access", "settlement_show"]
        visible:
          hasPermission("settlement_access") ||
          hasPermission("settlement_show"),
      },
      {
        title: t("dashboard.collections"),
        icon: (color: any) => <AccountBalanceWallet color={color} />,
        url: "/reports/receipts",
        // legacy: routes.receiptsOfInvoices.allowedPermissions => ["reports_of_invoices_access"]
        visible: hasPermission("reports_of_invoices_access"),
      },
      {
        title: t("dashboard.cashCollections"),
        icon: (color: any) => <PointOfSale color={color} />,
        url: "/reports/cash-collections",
        // legacy: routes.cashCollections.allowedPermissions => ["cash_collection_access"]
        visible: hasPermission("cash_collection_access"),
      },
    ];

    return [
      {
        sectionTitle: t("dashboard.billIssuersManagement"),
        icon: <BusinessOutlined />,
        visible: billIssuersSubItems.some((item) => item.visible),
        subItems: billIssuersSubItems,
      },
      {
        sectionTitle: t("dashboard.invoicesManagement"),
        icon: <ReceiptLong />,
        visible: invoicesSubItems.some((item) => item.visible),
        subItems: invoicesSubItems,
      },
      {
        sectionTitle: t("dashboard.customersManagement"),
        icon: <PeopleAlt />,
        visible: customersSubItems.some((item) => item.visible),
        subItems: customersSubItems,
      },
      {
        sectionTitle: t("dashboard.electricityBills"),
        icon: <FlashOn />,
        visible: electricitySubItems.some((item) => item.visible),
        subItems: electricitySubItems,
      },
      {
        sectionTitle: t("dashboard.usersManagement"),
        icon: <People />,
        visible: usersManagementSubItems.some((item) => item.visible),
        subItems: usersManagementSubItems,
      },
      {
        sectionTitle: t("dashboard.settingsManagement"),
        icon: <Settings />,
        visible: settingsSubItems.some((item) => item.visible),
        subItems: settingsSubItems,
      },
      {
        sectionTitle: t("dashboard.reportsManagement"),
        icon: <Assessment />,
        visible: reportsSubItems.some((item) => item.visible),
        subItems: reportsSubItems,
      },
    ];
  }, [t, hasPermission]);
  const router = useRouter();
  const { logout } = useAuth();
  const { mode, toggleColorMode } = useThemeMode(); // Theme mode and toggle function
  const theme = useTheme(); // Access the current theme
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true); // State for desktop sidebar
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null); // State for dropdown menu
  const open = Boolean(anchorEl);
  const locale = useLocale();
  const path = usePathname();
  const relativePath = React.useMemo(() => {
    if (!path || !locale) return "/";
    if (path.startsWith(`/${locale}`)) {
      const p = path.slice(String(locale).length + 1) || "/";
      return p.startsWith("/") ? p : `/${p}`;
    }
    return path;
  }, [path, locale]);
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleDesktopToggle = () => {
    setDesktopOpen(!desktopOpen); // Toggle desktop sidebar
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const drawer = (
    <div>
      <Toolbar
        children={
          <img
            src="/images/logo.png" // from public/images
            alt="logo"
            style={{
              width: 60,
              height: "auto",
              display: "block",
              margin: "1rem auto",
            }} // responsive width
          />
        }
      />
      <Divider />
      <List>
        {sideBarList.map((section, sectionIndex) => (
          <React.Fragment key={sectionIndex}>
            {section.visible ? (
              <>
                <ListItem
                  color="inherit"
                  component={Button}
                  onClick={() => handleToggle(sectionIndex)}
                >
                  <ListItemIcon>{section.icon}</ListItemIcon>
                  <ListItemText primary={section.sectionTitle} />
                  {openSectionIndex === sectionIndex ? (
                    <ExpandLess />
                  ) : (
                    <ExpandMore />
                  )}
                </ListItem>
                <Collapse
                  in={openSectionIndex === sectionIndex}
                  timeout="auto"
                  unmountOnExit
                >
                  <List disablePadding>
                    {section.subItems.map(
                      (item, itemIndex) =>
                        item.visible && (
                          <ListItem
                            color={
                              `/${locale}${item.url}` === path
                                ? "primary"
                                : "inherit"
                            }
                            key={itemIndex}
                            component={Button}
                            sx={{ pl: 4 }}
                            onClick={() => router.push(`/${locale}${item.url}`)}
                          >
                            <ListItemIcon>
                              {item.icon(
                                `/${locale}${item.url}` === path
                                  ? "primary"
                                  : "inherit"
                              )}
                            </ListItemIcon>
                            <ListItemText primary={item.title} />
                          </ListItem>
                        )
                    )}
                  </List>
                </Collapse>
                <Divider />
              </>
            ) : null}
          </React.Fragment>
        ))}
      </List>
    </div>
  );
  // Open the section containing the active path on mount
  useEffect(() => {
    const activeSectionIndex = sideBarList.findIndex((section) =>
      section.subItems.some((item) => `/${locale}${item.url}` === path)
    );
    if (activeSectionIndex !== -1) {
      setOpenSectionIndex(activeSectionIndex);
    }
  }, [sideBarList, locale, path]);

  const getPermissionsForRoute = (routePath: string): string[] | null => {
    // Users
    if (routePath === "/users") return ["user_access"];
    if (routePath === "/users/create") return ["user_create"];
    if (routePath.startsWith("/users/") && routePath.endsWith("/update")) {
      return ["user_edit"];
    }
    if (routePath.startsWith("/users/")) {
      return ["user_access", "user_show"];
    }

    // Roles
    if (routePath === "/roles") return ["role_access"];
    if (routePath === "/roles/create") return ["role_create"];
    if (routePath.startsWith("/roles/") && routePath.endsWith("/update")) {
      return ["role_edit"];
    }
    if (routePath.startsWith("/roles/")) {
      return ["role_access", "role_show"];
    }

    // Customers & sub-customers
    if (routePath === "/customers") return ["customer_show"];
    if (routePath === "/customers/create") return ["customer_create"];
    if (routePath.startsWith("/customers/") && routePath.endsWith("/update")) {
      return ["customer_edit"];
    }
    if (
      routePath.startsWith("/customers/") &&
      routePath.includes("/sub-customers/")
    ) {
      if (routePath.endsWith("/create")) return ["sub_customer_create"];
      if (routePath.endsWith("/update")) return ["sub_customer_edit"];
      if (
        routePath.includes("/sub-customers/") &&
        !routePath.endsWith("/create") &&
        !routePath.endsWith("/update")
      ) {
        return ["sub_customer_access", "sub_customer_show"];
      }
    }
    if (routePath.startsWith("/customers/")) {
      return ["customer_access", "customer_show"];
    }

    // Bill issuers & branches
    if (routePath === "/bill-issuers") return ["bill_issuer_access"];
    if (routePath === "/bill-issuers/create") return ["bill_issuer_create"];
    if (
      routePath.startsWith("/bill-issuers/") &&
      routePath.endsWith("/update")
    ) {
      if (routePath.includes("/branches/")) return ["branch_edit"];
      return ["bill_issuer_edit"];
    }
    if (
      routePath.startsWith("/bill-issuers/") &&
      routePath.includes("/branches/")
    ) {
      if (routePath.endsWith("/create")) return ["branch_create"];
      return ["bill_issuer_show_branches"];
    }
    if (routePath.startsWith("/bill-issuers/")) {
      return ["invoice_payment_order_show"];
    }

    // Activity types
    if (routePath === "/activityTypes") return ["activity_type_show"];
    if (routePath === "/activityTypes/create") return ["activity_type_create"];
    if (
      routePath.startsWith("/activityTypes/") &&
      routePath.endsWith("/update")
    ) {
      return ["user_access"]; // as in legacy routes
    }

    // Cities & areas
    if (routePath === "/cities") return ["city_access"];
    if (routePath === "/cities/create") return ["city_create"];
    if (routePath.startsWith("/cities/") && routePath.endsWith("/update")) {
      return ["city_edit"];
    }
    if (routePath.startsWith("/cities/") && routePath.includes("/areas")) {
      if (routePath.endsWith("/create")) return ["city_create"];
      return ["city_access"];
    }

    // Invoices (non-gecol)
    if (routePath === "/invoices") {
      return ["invoice_payment_orders_not_gecol_access"];
    }
    if (routePath === "/invoices/create") {
      return ["invoice_payment_order_create"];
    }
    if (routePath.startsWith("/invoices/")) {
      return ["invoice_payment_order_show"];
    }

    // Gecol invoices & token infos
    if (routePath === "/gecol/invoices") return ["gecol_invoices_access"];
    if (routePath === "/gecol/invoices/create")
      return ["gecol_invoices_create"];
    if (routePath.startsWith("/gecol/invoices/"))
      return ["gecol_invoices_access"];

    if (routePath === "/gecol/tokenInfos") return ["gecol_token_info_access"];
    if (routePath.startsWith("/gecol/tokenInfos/"))
      return ["gecol_token_info_show"];

    // Audit logs
    if (routePath === "/auditLogs")
      return ["audit_log_access", "audit_log_show"];

    // Reports - invoices & receipts
    if (routePath === "/reports/invoices")
      return ["reports_of_invoices_access"];
    if (routePath === "/reports/receipts")
      return ["reports_of_invoices_access"];

    // Reports - settlements
    if (routePath === "/reports/settlements")
      return ["settlement_access", "settlement_show"];
    if (routePath === "/reports/settlements/create")
      return ["settlement_create"];
    if (routePath.startsWith("/reports/settlements/")) {
      return ["settlement_show", "settlement_access"];
    }

    // Reports - cash collections
    if (routePath === "/reports/cash-collections")
      return ["cash_collection_access"];
    if (routePath === "/reports/cash-collections/create")
      return ["cash_collection_create"];
    if (routePath.startsWith("/reports/cash-collections/")) {
      return ["cash_collection_show"];
    }

    // Profile, dashboard home, etc. fall back to no explicit permission
    return null;
  };

  const requiredPermissions = getPermissionsForRoute(relativePath);

  return (
    <Box sx={{ display: "flex" }}>
      {/* <MaintenanceOverlay show={workInProgress} /> */}
      {/* <SleepModeOverlay show={isInactive} onUnlock={unlock} /> */}
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: desktopOpen ? `calc(100% - ${drawerWidth}px)` : "100%" },
          ml: { sm: desktopOpen ? `${drawerWidth}px` : 0 },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <IconButton
            color="inherit"
            aria-label="toggle desktop drawer"
            edge="start"
            onClick={handleDesktopToggle}
            sx={{ mr: 2, display: { xs: "none", sm: "block" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {t("dashboard.invoicingSystem")}
          </Typography>
          <LanguageSwitcher color="white" />
          {/* <NotificationBadge /> */}
          <IconButton color="inherit" onClick={toggleColorMode}>
            {mode === "dark" ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <IconButton
            color="inherit"
            onClick={handleMenuOpen}
            aria-controls="profile-menu"
            aria-haspopup="true"
          >
            <MoreVert />
          </IconButton>
          <Menu
            dir="rtl"
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
          >
            <MenuItem
              sx={{ display: "flex" }}
              onClick={() => {
                router.push(`/${locale}/profile`);
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <Person fontSize="small" />
              </ListItemIcon>
              {t("dashboard.profile")}
            </MenuItem>
            <MenuItem
              sx={{ display: "flex" }}
              onClick={() => {
                router.push(`/${locale}/reset-password`);
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <LockReset fontSize="small" />
              </ListItemIcon>
              {t("dashboard.resetPassword")}
            </MenuItem>
            <MenuItem
              sx={{
                display: "flex",
                color: "red",
              }}
              onClick={() => {
                logout();
                router.push(`/${locale}/login`);
                toast.success(t("dashboard.messages.loggedoutSuccessfully"));
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <LogoutIcon sx={{ color: "red" }} fontSize="small" />
              </ListItemIcon>
              <Typography
                sx={{
                  fontFamily: "var(--font-tajawal)",
                }}
              >
                {t("dashboard.logout")}
              </Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { sm: desktopOpen ? drawerWidth : 0 },
          flexShrink: { sm: 0 },
        }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          anchor={"left"} // Adjust anchor for RTL
          ModalProps={{
            keepMounted: true, // Better open performance on mobile
          }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="persistent"
          open={desktopOpen}
          anchor={"left"} // Adjust anchor for RTL
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: desktopOpen ? drawerWidth : 0,
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: desktopOpen ? `calc(100% - ${drawerWidth}px)` : "100%",
        }}
      >
        <Toolbar />
        {requiredPermissions ? (
          <PermissionGuard permissions={requiredPermissions}>
            {children}
          </PermissionGuard>
        ) : (
          children
        )}
      </Box>
    </Box>
  );
}

export default Layout;
