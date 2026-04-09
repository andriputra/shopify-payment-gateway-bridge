import { config } from "../utils/config";
import { createBasicAuthHeader } from "../utils/crypto";
import { fetchJson } from "../utils/http";
import {
  CreatePaymentInput,
  CreatePaymentResult,
  NormalizedWebhookPayload,
  WebhookVerificationResult
} from "../types";
import { PaymentProvider } from "./base";

type XenditInvoiceResponse = {
  id: string;
  external_id: string;
  invoice_url: string;
};

type XenditWebhookPayload = {
  external_id: string;
  status: string;
  paid_amount?: number;
};

export class XenditProvider implements PaymentProvider {
  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    if (config.mockMode) {
      return {
        referenceId: `mock-xendit-${input.orderNumber}`,
        externalId: input.orderNumber,
        paymentUrl: `${config.appBaseUrl}/mock-payment/xendit/${encodeURIComponent(input.orderNumber)}`,
        rawResponse: { mock: true }
      };
    }

    const secretKey = config.providers.xendit.secretKey;
    if (!secretKey) {
      throw new Error("XENDIT_SECRET_KEY is not configured");
    }

    const payload = {
      external_id: input.orderNumber,
      amount: input.amount,
      currency: input.currency,
      payer_email: input.customer.email,
      description: `Shopify Order ${input.orderNumber}`,
      success_redirect_url: input.returnUrl,
      failure_redirect_url: input.returnUrl
    };

    const response = await fetchJson<XenditInvoiceResponse>("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: createBasicAuthHeader(secretKey)
      },
      body: JSON.stringify(payload)
    });

    return {
      referenceId: response.id,
      externalId: response.external_id,
      paymentUrl: response.invoice_url,
      rawResponse: response
    };
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    _rawBody: string
  ): Promise<WebhookVerificationResult> {
    if (config.mockMode) {
      return { isValid: true };
    }

    const expectedToken = config.providers.xendit.webhookToken;
    if (!expectedToken) {
      return { isValid: false, reason: "XENDIT_WEBHOOK_TOKEN is not configured" };
    }

    const actualToken = firstHeaderValue(headers["x-callback-token"]);
    if (!actualToken || actualToken !== expectedToken) {
      return { isValid: false, reason: "Invalid x-callback-token" };
    }

    return { isValid: true };
  }

  parseWebhook(rawBody: string): NormalizedWebhookPayload {
    const payload = JSON.parse(rawBody) as XenditWebhookPayload;

    return {
      externalId: payload.external_id,
      transactionStatus: mapXenditStatus(payload.status),
      paidAmount: payload.paid_amount,
      rawPayload: payload
    };
  }
}

function firstHeaderValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function mapXenditStatus(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
    case "SETTLED":
      return "paid" as const;
    case "EXPIRED":
      return "expired" as const;
    case "FAILED":
      return "failed" as const;
    default:
      return "pending" as const;
  }
}
