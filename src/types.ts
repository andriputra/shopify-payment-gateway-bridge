export type SupportedProvider = "xendit" | "midtrans";

export type CreatePaymentInput = {
  provider: SupportedProvider;
  shopifyOrderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  customer: {
    fullName: string;
    email: string;
  };
  returnUrl?: string;
};

export type PaymentRecordStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired";

export type PaymentRecord = {
  id: string;
  provider: SupportedProvider;
  shopifyOrderId: string;
  orderNumber: string;
  externalId: string;
  paymentUrl: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, string>;
};

export type CreatePaymentResult = {
  referenceId: string;
  externalId: string;
  paymentUrl: string;
  rawResponse: unknown;
};

export type WebhookVerificationResult = {
  isValid: boolean;
  reason?: string;
};

export type NormalizedWebhookPayload = {
  externalId: string;
  transactionStatus: PaymentRecordStatus;
  paidAmount?: number;
  rawPayload: unknown;
};
