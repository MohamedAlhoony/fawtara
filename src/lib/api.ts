import api from "@/lib/axios";
import {
  bankName as _bankName,
  accountId as _accountId,
  payment_method_identifier as _payment_method_identifier,
} from "./const";
export const login = async ({
  phoneNumber,
  password,
}: // recaptchaToken,
{
  phoneNumber: string;
  password: string;
  // recaptchaToken?: string;
}): Promise<any> => {
  return api.post<any>("/login", {
    email: phoneNumber,
    password: password,
    // recaptchaToken: recaptchaToken,
  });
};
export const getProfile = async (): Promise<any> => {
  return api.get<any>("/me");
};
export const requestSendOTP = async ({
  phoneNumber,
}: {
  phoneNumber: string;
}): Promise<any> => {
  return api.post<any>("/users/send-otp-to-reset-password", {
    phone: phoneNumber,
  });
};
export const completeResetPassword = async ({
  phone,
  otp,
  new_password,
  new_password_confirmation,
}: {
  phone: string;
  otp: string;
  new_password: string;
  new_password_confirmation: string;
}): Promise<any> => {
  return api.post<any>("/users/reset-password", {
    phone,
    otp,
    new_password,
    new_password_confirmation,
  });
};
export type InvoiceStatus =
  | "NEW"
  | "ACTIVE"
  | "PAID"
  | "REJECTED"
  | "PAYMENT_PENDING";

export const getInvoicesByBillIssuer = async ({
  billIssuerId,
  limit,
  page,
  invoice_status,
  user_id,
  from_date,
  to_date,
  does_not_have_settlement,
  is_collected,
  cash_collection_reference,
  all,
}: {
  billIssuerId: string;
  limit: number;
  all?: boolean;
  page: number;
  does_not_have_settlement?: boolean;
  is_collected?: boolean;
  invoice_status?: InvoiceStatus;
  cash_collection_reference?: string;
  from_date?: string;
  to_date?: string;
  user_id?: number;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers/${billIssuerId}/invoices`, {
    params: {
      limit,
      page,
      is_collected,
      all,
      does_not_have_settlement,
      user_id,
      invoice_status,
      cash_collection_reference,
      from_date,
      to_date,
    },
  });
};

export const getUsersByBillIssuer = async ({
  billIssuerId,
}: {
  billIssuerId: string;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers/${billIssuerId}/users`);
};

export const getInvoiciesBySts1token = async ({
  sts1token,
}: {
  sts1token: string;
}): Promise<any> => {
  return api.get<any>(`/invoice-payment-orders/search/by-sts1-token`, {
    params: {
      sts1_token: sts1token,
    },
  });
};

export const getBillIssuerById = async ({
  billIssuerId,
}: {
  billIssuerId: string;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers/${billIssuerId}`);
};

export const getBillPaymentOrderById = async ({
  billPaymentOrderId,
}: {
  billPaymentOrderId: string;
}): Promise<any> => {
  return api.get<any>(`/invoice-payment-orders/${billPaymentOrderId}`);
};

export const getGecolTokenInfo = async ({
  gecolToken,
}: {
  gecolToken: string;
}): Promise<any> => {
  return api.get<any>(`gecol-token-infos/${gecolToken}`);
};

export const checkMeter = async ({
  meterNumber,
}: {
  meterNumber: string;
}): Promise<any> => {
  return api.get<any>("/gecol/check-meter", {
    params: { meter_number: meterNumber },
  });
};

export const getAllPackages = async (): Promise<any> => {
  return api.get<any>("/gecol/get-all-packages");
};

export const generateGecolToken = async ({
  meterNumber,
  bankName = _bankName,
  accountId = _accountId,
  packageName,
  paymentMethodIdentifier = _payment_method_identifier,
  phoneNumber,
}: {
  meterNumber: string;
  bankName?: string;
  accountId?: string;
  packageName: string;
  paymentMethodIdentifier?: string;
  phoneNumber: string;
}): Promise<any> => {
  return api.post<any>("/gecol-token-infos/generate-token", {
    meter_number: meterNumber,
    bank_name: bankName,
    account_id: accountId,
    package_name: packageName,
    payment_method_identifier: paymentMethodIdentifier,
    phone_number: phoneNumber,
  });
};

export const getGecolTokenInfos = async ({
  from_date,
  to_date,
  status,
  package_name,
  page,
  limit,
  all,
}: {
  from_date?: string;
  to_date?: string;
  status?: "completed" | "failed" | "rejected";
  package_name?: string;
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/gecol-token-infos", {
    params: {
      from_date,
      to_date,
      status,
      package_name,
      page,
      limit,
      all,
    },
  });
};

export const gecolFindByMeterNumber = async ({
  meterNumber,
}: {
  meterNumber: string;
}): Promise<any> => {
  return api.get<any>(`/gecol-token-infos/find-by-meter-number/${meterNumber}`);
};

export const getCustomers = async ({
  page,
  limit,
  all,
}: {
  page: number;
  limit: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/customers-list", {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const sendOtpToCreateCustomer = async ({
  name,
  bank_account,
  phone,
  whatsapp_no,
  email,
  national_number,
  passport_number,
  profile_number,
}: {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
  national_number: string;
  passport_number: string;
  profile_number: string;
}): Promise<any> => {
  return api.post<any>("/customers/send-otp-to-create", {
    name,
    bank_account,
    phone,
    whatsapp_no,
    email,
    national_number,
    passport_number,
    profile_number,
  });
};

export const verifyOtpToCreateCustomer = async ({
  name,
  bank_account,
  phone,
  whatsapp_no,
  email,
  national_number,
  passport_number,
  profile_number,
  otp,
}: {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
  national_number: string;
  passport_number: string;
  profile_number: string;
  otp: string;
}): Promise<any> => {
  return api.post<any>("/customers", {
    name,
    bank_account,
    phone,
    whatsapp_no,
    email,
    national_number,
    passport_number,
    profile_number,
    otp,
  });
};

export const updateCustomer = async ({
  id,
  name,
  bank_account,
  phone,
  whatsapp_no,
  email,
  national_number,
  passport_number,
  profile_number,
}: {
  id: string;
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no: string;
  email: string;
  national_number: string;
  passport_number: string;
  profile_number: string;
}): Promise<any> => {
  return api.post<any>(`/customers/${id}?_method=PUT`, {
    name,
    bank_account,
    phone,
    whatsapp_no,
    email,
    national_number,
    passport_number,
    profile_number,
  });
};

export const getCustomerDetails = async ({
  id,
}: {
  id: string;
}): Promise<any> => {
  return api.get<any>(`/customers/${id}`);
};

export const getSubCustomerDetails = async ({
  id,
}: {
  id: string;
}): Promise<any> => {
  return api.get<any>(`/sub-customers/${id}`);
};

export const createSubCustomer = async ({
  name,
  bank_account,
  phone,
  whatsapp_no = "",
  email = "",
  customer_id,
}: {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no?: string;
  email?: string;
  customer_id: number;
}): Promise<any> => {
  return api.post<any>("/sub-customers", {
    name,
    bank_account,
    phone,
    whatsapp_no,
    email,
    customer_id,
  });
};

export const updateSubCustomer = async ({
  id,
  name,
  bank_account,
  phone,
  whatsapp_no = "",
  email = "",
  customer_id,
}: {
  name: string;
  bank_account: string;
  phone: string;
  whatsapp_no?: string;
  email?: string;
  customer_id: number;
  id: string;
}): Promise<any> => {
  return api.put<any>(`/sub-customers/${id}`, {
    name,
    bank_account,
    phone,
    whatsapp_no,
    email,
    customer_id,
  });
};

export const getCustomerSubCustomers = async ({
  id,
}: {
  id: string;
}): Promise<any> => {
  return api.get<any>(`customers/all-sub-customers/${id}`);
};
export type InvoiceStatusType = "ACTIVE" | "NEW" | "PAID" | "REJECTED";
export const getInvoicePaymentOrderList = async ({
  from_date,
  to_date,
  invoice_status,
  page,
  limit,
  all,
  is_collected,
  does_not_have_settlement,
  has_settlement,
  user_id,
}: {
  from_date?: string;
  to_date?: string;
  invoice_status?: InvoiceStatusType;
  page?: number;
  limit?: number;
  all?: boolean;
  user_id?: string;
  is_collected?: boolean;
  does_not_have_settlement?: boolean;
  has_settlement?: boolean;
}): Promise<any> => {
  return api.get<any>(`/invoice-payment-order-list`, {
    params: {
      from_date,
      to_date,
      invoice_status,
      page,
      user_id,
      limit,
      all,
      is_collected,
      does_not_have_settlement,
      has_settlement,
    },
  });
};

export const getInvoicePaymentOrderListByInvoiceNo = async ({
  invoice_no,
}: {
  invoice_no: string;
}): Promise<any> => {
  return api.get<any>(`/invoice-payment-orders/search/by-invoice-no`, {
    params: {
      invoice_no,
    },
  });
};

export const sendPaymentLink = async ({
  invoiceId,
}: {
  invoiceId: string;
}): Promise<any> => {
  return api.post<any>(
    `/invoice-payment-orders/${invoiceId}/send-payment-link`
  );
};

export const payBill_initTransaction = async ({
  customerCardId = "",
  customerBankName,
  MerchantBankName,
  merchantIban,
  amount,
  billNumber,
  transactionReference,
}: {
  customerCardId?: string;
  customerBankName: string;
  MerchantBankName: string;
  merchantIban: string;
  amount: number;
  billNumber: string;
  transactionReference: string;
}): Promise<any> => {
  return api.post<any>("/paybill/init-transaction", {
    customerCardId,
    customerBankName,
    MerchantBankName,
    merchantIban,
    amount,
    billNumber,
    transactionReference,
  });
};

export const createWithOnlyOneInstallment = async ({
  payment_status,
  invoice_total,
  customer_id,
  branch_id,
  sub_customer_id,
  photo,
}: {
  payment_status: 1 | 0;
  invoice_total: number;
  customer_id: number;
  branch_id: number;
  sub_customer_id?: number;
  photo?: File;
}): Promise<any> => {
  const formData = new FormData();
  formData.append("payment_status", String(payment_status));
  formData.append("invoice_total", String(invoice_total));
  formData.append("customer_id", String(customer_id));
  formData.append("branch_id", String(branch_id));

  if (sub_customer_id !== undefined && sub_customer_id !== null) {
    formData.append("sub_customer_id", String(sub_customer_id));
  }

  if (photo) {
    formData.append("photo", photo);
  }

  return api.post<any>(
    "/invoice-payment-orders/create-with-only-one-installment",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};

export const getBillIssuerBranches = async ({
  billIssuerId,
}: {
  billIssuerId: string;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers-braches/${billIssuerId}`);
};

export const getBillIssuersList = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers-list`, {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const createBillIssuer = async ({
  arabicName,
  englishName,
  category,
  email,
  authorizedEmployee,
  authorizedPhoneNumber,
  activityTypeId,
  commissionType,
  commissionValue,
  becomCommissionType,
  becomCommissionValue,
  logo,
}: {
  arabicName: string;
  englishName: string;
  category: "COMPANY" | "INDIVIDUAL";
  email: string;
  authorizedEmployee: string;
  authorizedPhoneNumber: string;
  activityTypeId: string;
  commissionType?: "PERCENTAGE" | "FIXED";
  commissionValue?: string;
  becomCommissionType?: "PERCENTAGE" | "FIXED";
  becomCommissionValue?: string;
  logo?: File;
}): Promise<any> => {
  const formData = new FormData();
  formData.append("name_ar", arabicName);
  formData.append("name_en", englishName);
  formData.append("category", category);
  formData.append("email", email);
  formData.append("authorized_employee", authorizedEmployee);
  formData.append("authorized_phone", authorizedPhoneNumber);
  formData.append("activity_type_id", activityTypeId);

  if (commissionType) {
    formData.append("commission_type", commissionType);
  }
  if (commissionValue) {
    formData.append("commission_value", commissionValue);
  }
  if (becomCommissionType) {
    formData.append("becom_commission_type", becomCommissionType);
  }
  if (becomCommissionValue) {
    formData.append("becom_commission_value", becomCommissionValue);
  }
  if (logo) {
    formData.append("logo", logo);
  }

  return api.post<any>("/bill-issuers", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const updateBillIssuer = async ({
  id,
  arabicName,
  englishName,
  category,
  email,
  authorizedEmployee,
  authorizedPhoneNumber,
  activityTypeId,
  commissionType,
  commissionValue,
  becomCommissionType,
  becomCommissionValue,
  logo,
}: {
  id: string;
  arabicName: string;
  englishName: string;
  category: "COMPANY" | "INDIVIDUAL";
  email: string;
  authorizedEmployee: string;
  authorizedPhoneNumber: string;
  activityTypeId: string;
  commissionType?: "PERCENTAGE" | "FIXED";
  commissionValue?: string;
  becomCommissionType?: "PERCENTAGE" | "FIXED";
  becomCommissionValue?: string;
  logo?: File;
}): Promise<any> => {
  const formData = new FormData();
  formData.append("name_ar", arabicName);
  formData.append("name_en", englishName);
  formData.append("category", category);
  formData.append("email", email);
  formData.append("authorized_employee", authorizedEmployee);
  formData.append("authorized_phone", authorizedPhoneNumber);
  formData.append("activity_type_id", activityTypeId);

  if (commissionType) {
    formData.append("commission_type", commissionType);
  }
  if (commissionValue) {
    formData.append("commission_value", commissionValue);
  }
  if (becomCommissionType) {
    formData.append("becom_commission_type", becomCommissionType);
  }
  if (becomCommissionValue) {
    formData.append("becom_commission_value", becomCommissionValue);
  }
  if (logo) {
    formData.append("logo", logo);
  }

  return api.post<any>(`/bill-issuers/${id}?_method=PUT`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getBillIssuerUsers = async ({
  billIssuerId,
}: {
  billIssuerId: string;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers/${billIssuerId}/users`);
};

export const getActivityTypes = async ({
  page,
  limit,
}: {
  page?: number;
  limit?: number;
}): Promise<any> => {
  return api.get<any>("/activity-types-list", {
    params: {
      page,
      limit,
    },
  });
};

export const getBillIssuerBranchesList = async ({
  billIssuerId,
}: {
  billIssuerId: string;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers-braches/${billIssuerId}`);
};

export const getCitiesList = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/cities-list", {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const createCity = async ({ name }: { name: string }): Promise<any> => {
  return api.post<any>("/cities", {
    name,
  });
};

export const updateCity = async ({
  cityId,
  name,
}: {
  cityId: string;
  name: string;
}): Promise<any> => {
  return api.put<any>(`/cities/${cityId}`, {
    name,
  });
};

export const getCityById = async ({
  cityId,
}: {
  cityId: string;
}): Promise<any> => {
  return api.get<any>(`/cities/${cityId}`);
};

export const getAreasList = async ({
  cityId,
  page,
  limit,
}: {
  cityId?: string;
  page?: number;
  limit?: number;
}): Promise<any> => {
  return api.get<any>(`/cities/${cityId}/areas`, {
    params: {
      page,
      limit,
    },
  });
};

export const createBillIssuerBranch = async ({
  billIssuerId,
  name,
  address,
  longitude,
  latitude,
  cityId,
  areaId,
}: {
  billIssuerId: string;
  name: string;
  address: string;
  longitude: number;
  latitude: number;
  cityId: string;
  areaId: string;
}): Promise<any> => {
  return api.post<any>("/branches", {
    name,
    address,
    longitude,
    latitude,
    city_id: cityId,
    area_id: areaId,
    bill_issuer_id: billIssuerId,
  });
};

export const updateBillIssuerBranch = async ({
  branchId,
  billIssuerId,
  name,
  address,
  longitude,
  latitude,
  cityId,
  areaId,
}: {
  billIssuerId: string;
  name: string;
  branchId: string;
  address: string;
  longitude: number;
  latitude: number;
  cityId: string;
  areaId: string;
}): Promise<any> => {
  return api.put<any>(`/branches/${branchId}`, {
    name,
    address,
    longitude,
    latitude,
    city_id: cityId,
    area_id: areaId,
    bill_issuer_id: billIssuerId,
  });
};

export const getBranchById = async ({
  branchId,
}: {
  branchId: string;
}): Promise<any> => {
  return api.get<any>(`/branches/${branchId}`);
};

export const getUsersList = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/users-list", {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const getUsersSearchText = async ({
  searchText,
}: {
  searchText: string;
}): Promise<any> => {
  return api.get<any>(
    `/users/search/full-search?searchText=${encodeURIComponent(searchText)}`
  );
};

export const enableUsreStatus = async ({
  userId,
}: {
  userId: string;
}): Promise<any> => {
  return api.post<any>(`/users/enable-user`, {
    id: userId,
  });
};

export const disableUserStatus = async ({
  userId,
}: {
  userId: string;
}): Promise<any> => {
  return api.delete<any>(`/users/${userId}`);
};

export const getRolesList = async ({
  page,
  limit,
}: {
  page?: number;
  limit?: number;
}): Promise<any> => {
  return api.get<any>("/roles-list", {
    params: {
      page,
    },
  });
};

export const createUser = async ({
  bill_issuer_id,
  full_name,
  name,
  email,
  password,
  phone,
  roles,
}: {
  bill_issuer_id: string;
  full_name: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  roles: number[];
}): Promise<any> => {
  return api.post<any>("/users", {
    bill_issuer_id,
    full_name,
    name,
    email,
    password,
    phone,
    roles,
  });
};

export const updateUser = async ({
  userId,
  bill_issuer_id,
  full_name,
  name,
  email,
  phone,
  roles,
}: {
  userId: string;
  bill_issuer_id: string;
  full_name: string;
  name: string;
  email: string;
  phone: string;
  roles: number[];
}): Promise<any> => {
  return api.put<any>(`/users/${userId}`, {
    bill_issuer_id,
    full_name,
    name,
    email,
    phone,
    roles,
  });
};

export const getUserById = async ({
  userId,
}: {
  userId: string;
}): Promise<any> => {
  return api.get<any>(`/users/${userId}`);
};

export const createRole = async ({
  title,
  permissions,
}: {
  title: string;
  permissions: number[];
}): Promise<any> => {
  return api.post<any>("/roles", {
    title,
    permissions,
  });
};

export const updateRole = async ({
  roleId,
  title,
  permissions,
}: {
  roleId: string;
  title: string;
  permissions: number[];
}): Promise<any> => {
  return api.put<any>(`/roles/${roleId}`, {
    title,
    permissions,
  });
};

export const fetchPermissions = async (): Promise<any> => {
  return api.get<any>("/permissions");
};

export const getRoleById = async ({
  roleId,
}: {
  roleId: string;
}): Promise<any> => {
  return api.get<any>(`/roles/${roleId}`);
};

export const getActivityList = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/activity-types-list", {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const disableActivityType = async ({
  activityTypeId,
}: {
  activityTypeId: string;
}): Promise<any> => {
  return api.delete<any>(`/activity-types/${activityTypeId}`);
};

export const enableActivityType = async ({
  activityTypeId,
}: {
  activityTypeId: string;
}): Promise<any> => {
  return api.post<any>(`/activity-types/enable`, {
    id: activityTypeId,
  });
};

export const createActivityType = async ({
  name,
}: {
  name: string;
}): Promise<any> => {
  return api.post<any>("/activity-types", {
    name,
  });
};

export const updateActivityType = async ({
  id,
  name,
}: {
  name: string;
  id: string;
}): Promise<any> => {
  return api.put<any>(`activity-types/${id}`, {
    name,
  });
};

export const getCityAreas = async ({
  cityId,
}: {
  cityId: string;
}): Promise<any> => {
  return api.get<any>(`/cities/${cityId}/areas`);
};
export const createArea = async ({
  cityId,
  name,
}: {
  cityId: string;
  name: string;
}): Promise<any> => {
  return api.post<any>(`/areas`, {
    name,
    city_id: cityId,
  });
};
export const updateArea = async ({
  areaId,
  name,
}: {
  areaId: string;
  name: string;
}): Promise<any> => {
  return api.put<any>(`/areas/${areaId}?_method=PUT`, {
    name,
  });
};

export const getAuditLogs = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/audit-logs-list", {
    params: {
      page,
      all,
      limit,
    },
  });
};

export const getSettlements = async ({
  page,
  limit,
  all,
}: {
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/settlements", {
    params: {
      page,
      limit,
      all,
    },
  });
};

export const getSettlementById = async ({
  settlementId,
}: {
  settlementId: string;
}): Promise<any> => {
  return api.get<any>(`/settlements/${settlementId}`);
};

export const downloadSettlementPdf = async ({
  settlementId,
}: {
  settlementId: string;
}): Promise<any> => {
  return api.get<any>(`/settlements/${settlementId}/download-pdf`, {
    responseType: "blob",
  });
};

export const getCashCollections = async ({
  from_date,
  to_date,
  status,
  page,
  limit,
  all,
}: {
  from_date?: string;
  to_date?: string;
  status?: "pending" | "completed" | "partially_completed";
  page?: number;
  limit?: number;
  all?: boolean;
}): Promise<any> => {
  return api.get<any>("/cash-collections", {
    params: {
      from_date,
      to_date,
      status,
      page,
      limit,
      all,
    },
  });
};
export const getCashCollectionById = async ({
  id,
}: {
  id: string;
}): Promise<any> => {
  return api.get<any>(`/cash-collections/${id}`);
};

export const downloadCashCollection = async ({
  id,
}: {
  id: string;
}): Promise<any> => {
  return api.get<any>(`/download-cash-collection/${id}`, {
    responseType: "blob",
  });
};

export const getFullAmountWithCommissions = async ({
  invoice_status = "paid",
}: {
  invoice_status?: string;
} = {}): Promise<any> => {
  return api.get<any>(
    "/invoice-payment-order/get-full-amount-with-commissions",
    {
      params: {
        invoice_status,
      },
    }
  );
};

export const createCashCollection = async ({
  collected_from_user_id,
  invoice_payment_order_ids,
}: {
  collected_from_user_id: number;
  invoice_payment_order_ids: string[];
}): Promise<any> => {
  return api.post<any>("/cash-collections", {
    collected_from_user_id,
    invoice_payment_order_ids,
  });
};

export const createSettlement = async ({
  bill_issuer_id,
  invoice_payment_order_ids,
}: {
  bill_issuer_id: string;
  invoice_payment_order_ids: string[];
}): Promise<any> => {
  return api.post<any>("/settlements", {
    bill_issuer_id,
    invoice_payment_order_ids,
  });
};

export const getPaymentMethods = async ({
  limit,
  page,
}: {
  page: number; // items per page (per_page) – kept name for backwards compatibility
  limit: number; // current page for pagination (?page=)
}): Promise<any> => {
  return api.get<any>(`/payment-methods-list/${limit}`, {
    params: {
      page: page,
    },
  });
};

export const enablePaymentMethod = async ({
  paymentMethodId,
}: {
  paymentMethodId: string;
}): Promise<any> => {
  return api.post<any>(`/payment-methods/enable-payment-method`, {
    id: paymentMethodId,
  });
};
export const disablePaymentMethod = async ({
  paymentMethodId,
}: {
  paymentMethodId: string;
}): Promise<any> => {
  return api.delete<any>(`/payment-methods/${paymentMethodId}`);
};

export const getPaymentMethodById = async ({
  paymentMethodId,
}: {
  paymentMethodId: string;
}): Promise<any> => {
  return api.get<any>(`/payment-methods/${paymentMethodId}`);
};

export const createPaymentMethod = async ({
  name,
  user_id,
  provider,
  identifier,
  data,
}: {
  name: string;
  user_id: number;
  provider: string;
  identifier: string;
  data: {
    secure_key: string;
    merchant_id: string;
    terminal_id: string;
  };
}): Promise<any> => {
  return api.post<any>("/payment-methods", {
    name,
    user_id,
    provider,
    identifier,
    data,
  });
};

export const updatePaymentMethod = async ({
  paymentMethodId,
  name,
  user_id,
  provider,
  identifier,
  data,
}: {
  paymentMethodId: string;
  name: string;
  user_id: number;
  provider: string;
  identifier: string;
  data: {
    secure_key: string;
    merchant_id: string;
    terminal_id: string;
  };
}): Promise<any> => {
  return api.put<any>(`/payment-methods/${paymentMethodId}`, {
    name,
    user_id,
    provider,
    identifier,
    data,
  });
};
