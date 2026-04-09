import { SupportedProvider } from "../types";
import { PaymentProvider } from "./base";
import { MidtransProvider } from "./midtrans";
import { XenditProvider } from "./xendit";

const providers: Record<SupportedProvider, PaymentProvider> = {
  xendit: new XenditProvider(),
  midtrans: new MidtransProvider()
};

export function getProvider(provider: SupportedProvider): PaymentProvider {
  const instance = providers[provider];
  if (!instance) {
    throw new Error(`Unsupported provider: ${provider}`);
  }
  return instance;
}
