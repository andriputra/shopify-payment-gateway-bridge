import express from "express";
import { createPaymentRouter } from "./routes/payments";
import { createWebhookRouter } from "./routes/webhooks";
import { PaymentStore } from "./services/payment-store";
import { ShopifyService } from "./services/shopify-service";

export function createApp() {
  const app = express();
  const store = new PaymentStore();
  const shopifyService = new ShopifyService();

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/payments", express.json({ limit: "1mb" }), createPaymentRouter(store));
  app.use("/webhooks/gateway", createWebhookRouter(store, shopifyService));

  return app;
}
