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
  const sideBarList = [
    {
      sectionTitle: t("dashboard.billIssuersManagement"),
      icon: <BusinessOutlined />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.billIssuers"),
          icon: (color: any) => <BusinessOutlined color={color} />,
          url: "/bill-issuers",
          visible: true,
        },
        {
          title: t("dashboard.newBillIssuer"),
          icon: (color: any) => <AddBusinessOutlined color={color} />,
          url: "/bill-issuers/create",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.invoicesManagement"),
      icon: <ReceiptLong />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.invoices"),
          icon: (color: any) => <ReceiptLong color={color} />,
          url: "/invoices",
          visible: true,
        },
        {
          title: t("dashboard.newInvoice"),
          icon: (color: any) => <Add color={color} />,
          url: "/invoices/create",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.customersManagement"),
      icon: <PeopleAlt />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.customers"),
          icon: (color: any) => <PeopleAlt color={color} />,
          url: "/customers",
          visible: true,
        },
        {
          title: t("dashboard.newCustomer"),
          icon: (color: any) => <PersonAdd color={color} />,
          url: "/customers/create",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.electricityBills"),
      icon: <FlashOn />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.bills"),
          icon: (color: any) => <Paid color={color} />,
          url: "/gecol/invoices",
          visible: true,
        },
        {
          title: t("dashboard.meterReadings"),
          icon: (color: any) => <Assessment color={color} />,
          url: "/gecol/tokenInfos",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.usersManagement"),
      icon: <People />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.users"),
          icon: (color: any) => <People color={color} />,
          url: "/users",
          visible: true,
        },
        {
          title: t("dashboard.roles"),
          icon: (color: any) => <Security color={color} />,
          url: "/roles",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.settingsManagement"),
      icon: <Settings />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.activityTypes"),
          icon: (color: any) => <Assignment color={color} />,
          url: "/activityTypes",
          visible: true,
        },
        {
          title: t("dashboard.cities"),
          icon: (color: any) => <LocationCity color={color} />,
          url: "/cities",
          visible: true,
        },
        {
          title: t("dashboard.auditLogs"),
          icon: (color: any) => <FactCheck color={color} />,
          url: "/auditLogs",
          visible: true,
        },
      ],
    },
    {
      sectionTitle: t("dashboard.reportsManagement"),
      icon: <Assessment />,
      visible: true,
      subItems: [
        {
          title: t("dashboard.reportInvoices"),
          icon: (color: any) => <ReceiptLong color={color} />,
          url: "/reports/invoices",
          visible: true,
        },
        {
          title: t("dashboard.settlements"),
          icon: (color: any) => <AttachMoney color={color} />,
          url: "/reports/settlements",
          visible: true,
        },
        {
          title: t("dashboard.collections"),
          icon: (color: any) => <AccountBalanceWallet color={color} />,
          url: "/reports/receipts",
          visible: true,
        },
        {
          title: t("dashboard.cashCollections"),
          icon: (color: any) => <PointOfSale color={color} />,
          url: "/reports/cash-collections",
          visible: true,
        },
      ],
    },
  ];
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
  }, []);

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
        {children}
      </Box>
    </Box>
  );
}

export default Layout;
