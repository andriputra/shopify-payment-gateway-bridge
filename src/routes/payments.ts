import { randomUUID } from "crypto";
import { Router } from "express";
import { getProvider } from "../providers";
import { PaymentStore } from "../services/payment-store";
import { CreatePaymentInput, PaymentRecord } from "../types";

export function createPaymentRouter(store: PaymentStore) {
  const router = Router();

  router.post("/create", async (req, res) => {
    try {
      const input = req.body as CreatePaymentInput;
      validateCreatePaymentInput(input);

      const provider = getProvider(input.provider);
      const result = await provider.createPayment(input);

      const now = new Date().toISOString();
      const record: PaymentRecord = {
        id: randomUUID(),
        provider: input.provider,
        shopifyOrderId: input.shopifyOrderId,
        orderNumber: input.orderNumber,
        externalId: result.externalId,
        paymentUrl: result.paymentUrl,
        amount: input.amount,
        currency: input.currency,
        status: "pending",
        createdAt: now,
        updatedAt: now,
        metadata: {
          referenceId: result.referenceId
        }
      };

      store.save(record);

      res.json({
        success: true,
        data: {
          provider: input.provider,
          referenceId: result.referenceId,
          externalId: result.externalId,
          paymentUrl: result.paymentUrl
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  return router;
}

function validateCreatePaymentInput(input: Partial<CreatePaymentInput>): asserts input is CreatePaymentInput {
  if (!input.provider) {
    throw new Error("provider is required");
  }
  if (!input.shopifyOrderId) {
    throw new Error("shopifyOrderId is required");
  }
  if (!input.orderNumber) {
    throw new Error("orderNumber is required");
  }
  if (!input.amount || input.amount <= 0) {
    throw new Error("amount must be greater than 0");
  }
  if (!input.currency) {
    throw new Error("currency is required");
  }
  if (!input.customer?.email) {
    throw new Error("customer.email is required");
  }
  if (!input.customer?.fullName) {
    throw new Error("customer.fullName is required");
  }
}
