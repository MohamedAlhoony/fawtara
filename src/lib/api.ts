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
}: {
  billIssuerId: string;
  limit: number;
  page: number;
  invoice_status?: InvoiceStatus;
  from_date?: string;
  to_date?: string;
  user_id?: number;
}): Promise<any> => {
  return api.get<any>(`/bill-issuers/${billIssuerId}/invoices`, {
    params: {
      limit,
      page,
      user_id,
      invoice_status,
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
}: {
  from_date?: string;
  to_date?: string;
  status?: "completed" | "failed" | "rejected";
  package_name?: string;
  page?: number;
  limit?: number;
}): Promise<any> => {
  return api.get<any>("/gecol-token-infos", {
    params: {
      from_date,
      to_date,
      status,
      package_name,
      page,
      limit,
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
}: {
  page: number;
  limit: number;
}): Promise<any> => {
  return api.get<any>("/customers-list", {
    params: {
      page,
      limit,
    },
  });
};
