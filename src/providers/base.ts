import {
  CreatePaymentInput,
  CreatePaymentResult,
  NormalizedWebhookPayload,
  WebhookVerificationResult
} from "../types";

export interface PaymentProvider {
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  verifyWebhook(headers: Record<string, string | string[] | undefined>, rawBody: string): Promise<WebhookVerificationResult>;
  parseWebhook(rawBody: string): NormalizedWebhookPayload;
}
