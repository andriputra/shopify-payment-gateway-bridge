type ProviderConfig = {
  secretKey?: string;
  webhookToken?: string;
  clientKey?: string;
  isProduction?: boolean;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const isMockMode = String(process.env.MOCK_MODE ?? "false") === "true";

export const config = {
  mockMode: isMockMode,
  port: Number(process.env.APP_PORT ?? 3000),
  appBaseUrl: process.env.APP_BASE_URL ?? "http://localhost:3000",
  shopify: {
    storeDomain: isMockMode ? process.env.SHOPIFY_STORE_DOMAIN ?? "dummy.myshopify.com" : requireEnv("SHOPIFY_STORE_DOMAIN"),
    adminAccessToken: isMockMode
      ? process.env.SHOPIFY_ADMIN_ACCESS_TOKEN ?? "dummy-access-token"
      : requireEnv("SHOPIFY_ADMIN_ACCESS_TOKEN")
  },
  providers: {
    xendit: {
      secretKey: process.env.XENDIT_SECRET_KEY,
      webhookToken: process.env.XENDIT_WEBHOOK_TOKEN
    } satisfies ProviderConfig,
    midtrans: {
      secretKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.MIDTRANS_CLIENT_KEY,
      isProduction: String(process.env.MIDTRANS_IS_PRODUCTION ?? "false") === "true"
    } satisfies ProviderConfig
  }
};
