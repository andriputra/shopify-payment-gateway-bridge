import express, { Router } from "express";
import { getProvider } from "../providers";
import { PaymentStore } from "../services/payment-store";
import { ShopifyService } from "../services/shopify-service";
import { SupportedProvider } from "../types";

export function createWebhookRouter(store: PaymentStore, shopifyService: ShopifyService) {
  const router = Router();

  router.post(
    "/:provider",
    express.text({ type: "*/*" }),
    async (req, res) => {
      try {
        const providerName = req.params.provider as SupportedProvider;
        const provider = getProvider(providerName);
        const rawBody = req.body as string;

        const verification = await provider.verifyWebhook(req.headers, rawBody);
        if (!verification.isValid) {
          return res.status(401).json({
            success: false,
            error: verification.reason ?? "Webhook verification failed"
          });
        }

        const webhook = provider.parseWebhook(rawBody);
        const payment = store.findByExternalId(webhook.externalId);

        if (!payment) {
          return res.status(404).json({
            success: false,
            error: `Payment not found for externalId ${webhook.externalId}`
          });
        }

        store.updateStatus(payment.externalId, webhook.transactionStatus);

        if (webhook.transactionStatus === "paid") {
          await shopifyService.markOrderAsPaid(payment.shopifyOrderId);
        }

        return res.json({
          success: true
        });
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }
  );

  return router;
}
