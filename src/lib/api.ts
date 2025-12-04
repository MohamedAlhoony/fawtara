import api from "@/lib/axios";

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
