import { config } from "../utils/config";
import { createBasicAuthHeader, sha512 } from "../utils/crypto";
import { fetchJson } from "../utils/http";
import {
  CreatePaymentInput,
  CreatePaymentResult,
  NormalizedWebhookPayload,
  WebhookVerificationResult
} from "../types";
import { PaymentProvider } from "./base";

type MidtransCreateResponse = {
  token: string;
  redirect_url: string;
};

type MidtransWebhookPayload = {
  order_id: string;
  transaction_status: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
};

export class MidtransProvider implements PaymentProvider {
  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    if (config.mockMode) {
      return {
        referenceId: `mock-midtrans-${input.orderNumber}`,
        externalId: input.orderNumber,
        paymentUrl: `${config.appBaseUrl}/mock-payment/midtrans/${encodeURIComponent(input.orderNumber)}`,
        rawResponse: { mock: true }
      };
    }

    const serverKey = config.providers.midtrans.secretKey;
    if (!serverKey) {
      throw new Error("MIDTRANS_SERVER_KEY is not configured");
    }

    const baseUrl = config.providers.midtrans.isProduction
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com";

    const payload = {
      transaction_details: {
        order_id: input.orderNumber,
        gross_amount: input.amount
      },
      customer_details: {
        first_name: input.customer.fullName,
        email: input.customer.email
      },
      callbacks: {
        finish: input.returnUrl
      }
    };

    const response = await fetchJson<MidtransCreateResponse>(`${baseUrl}/snap/v1/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: createBasicAuthHeader(serverKey)
      },
      body: JSON.stringify(payload)
    });

    return {
      referenceId: response.token,
      externalId: input.orderNumber,
      paymentUrl: response.redirect_url,
      rawResponse: response
    };
  }

  async verifyWebhook(
    _headers: Record<string, string | string[] | undefined>,
    rawBody: string
  ): Promise<WebhookVerificationResult> {
    if (config.mockMode) {
      return { isValid: true };
    }

    const serverKey = config.providers.midtrans.secretKey;
    if (!serverKey) {
      return { isValid: false, reason: "MIDTRANS_SERVER_KEY is not configured" };
    }

    const payload = JSON.parse(rawBody) as MidtransWebhookPayload;
    const expectedSignature = sha512(
      `${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`
    );

    if (expectedSignature !== payload.signature_key) {
      return { isValid: false, reason: "Invalid signature_key" };
    }

    return { isValid: true };
  }

  parseWebhook(rawBody: string): NormalizedWebhookPayload {
    const payload = JSON.parse(rawBody) as MidtransWebhookPayload;

    return {
      externalId: payload.order_id,
      transactionStatus: mapMidtransStatus(payload.transaction_status),
      paidAmount: Number(payload.gross_amount),
      rawPayload: payload
    };
  }
}

function mapMidtransStatus(status: string) {
  switch (status.toLowerCase()) {
    case "settlement":
    case "capture":
      return "paid" as const;
    case "expire":
      return "expired" as const;
    case "deny":
    case "cancel":
    case "failure":
      return "failed" as const;
    default:
      return "pending" as const;
  }
}
