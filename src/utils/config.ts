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

export const config = {
  port: Number(process.env.APP_PORT ?? 3000),
  appBaseUrl: process.env.APP_BASE_URL ?? "http://localhost:3000",
  shopify: {
    storeDomain: requireEnv("SHOPIFY_STORE_DOMAIN"),
    adminAccessToken: requireEnv("SHOPIFY_ADMIN_ACCESS_TOKEN")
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
