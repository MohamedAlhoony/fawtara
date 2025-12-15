"use client";

import React, { createContext, useContext, useEffect } from "react";
import { getProfile } from "@/lib/api"; // Import the getProfile function
import { CircularProgress, Box } from "@mui/material"; // Loader component
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/providers/AuthProvider";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation"; // replaced next/router
interface Permission {
  id: number;
  title: string;
}
interface Role {
  id: number;
  title: string;
  permissions: Permission[];
}
interface BillIssuer {
  id: string;
  name_ar: string;
  name_en: string;
  category: string;
  email: string;
  authorized_employee: string;
  authorized_phone: string;
  commission_type: string;
  commission_value: string;
  becom_commission_type: string;
  becom_commission_value: string;
  can_create_pre_paid_invoices: number;
  api_key: string;
  activity_type_id: number;
  user_id: number | null;
  is_default_payments_allowed: number;
  allowed_vouchers: unknown;
  bank_payment_id: number;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  logo: string | null;
  media: unknown[];
}
interface User {
  id: number;
  name: string;
  email: string;
  full_name: string;
  phone: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  bill_issuer_id: string;
  bill_issuer: BillIssuer;
  roles: Role[];
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  hasPermission: (permissionKey: string) => boolean;
  hasAnyPermission: (permissionKeys: string[]) => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Use React Query's useQuery to fetch user data

  const { isAuthenticated } = useAuth();
  const pathname = usePathname(); // replaced useRouter()
  const [user, setUser] = React.useState<User | null>(null);
  const t = useTranslations("app");
  const {
    data,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["userProfile"],
    queryFn: getProfile,
    enabled: isAuthenticated && !user, // prevents running with empty id
    // staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  useEffect(() => {
    if (isAuthenticated) {
      refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if ((data as any)?.data?.data) {
      setUser((data as any).data.data as User);
    }
  }, [data]);

  // derived flag: do we have a user loaded?
  const hasUser = !!user;

  // Check if user has a specific permission key
  const hasPermission = (permissionKey: string): boolean => {
    if (!user) return false;
    const userPermissions =
      user.roles?.flatMap((r) => r?.permissions?.map((p) => p.title) ?? []) ??
      [];
    return userPermissions.includes(permissionKey);
  };

  // Check if user has any of the provided permission keys (OR logic)
  const hasAnyPermission = (permissionKeys: string[]): boolean => {
    if (!user) return false;
    const userPermissions =
      user.roles?.flatMap((r) => r?.permissions?.map((p) => p.title) ?? []) ??
      [];
    return permissionKeys.some((key) => userPermissions.includes(key));
  };

  if (loading && !hasUser) {
    // Show a loader while fetching user data and no user yet
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !hasUser && !pathname?.endsWith("/login")) {
    // Show error only if there is no user data yet
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <p>{t("profile.errorMessage")}</p>
      </Box>
    );
  }

  return (
    <UserContext.Provider
      value={{ user, loading, hasPermission, hasAnyPermission }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to use the UserContext
export function useUser(): UserContextType {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
