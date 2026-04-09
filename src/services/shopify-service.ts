import { config } from "../utils/config";
import { fetchJson } from "../utils/http";

type GraphqlResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

type MarkAsPaidResponse = {
  orderMarkAsPaid: {
    userErrors: Array<{ field: string[] | null; message: string }>;
  };
};

export class ShopifyService {
  async markOrderAsPaid(orderId: string) {
    if (config.mockMode) {
      console.log(`[MOCK] markOrderAsPaid called for ${orderId}`);
      return;
    }

    const query = `
      mutation MarkOrderAsPaid($input: OrderMarkAsPaidInput!) {
        orderMarkAsPaid(input: $input) {
          userErrors {
            field
            message
          }
        }
      }
    `;

    const response = await fetchJson<GraphqlResponse<MarkAsPaidResponse>>(
      `https://${config.shopify.storeDomain}/admin/api/2025-01/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": config.shopify.adminAccessToken
        },
        body: JSON.stringify({
          query,
          variables: {
            input: {
              id: orderId
            }
          }
        })
      }
    );

    if (response.errors?.length) {
      throw new Error(`Shopify GraphQL error: ${response.errors.map((item) => item.message).join(", ")}`);
    }

    const userErrors = response.data?.orderMarkAsPaid.userErrors ?? [];
    if (userErrors.length > 0) {
      throw new Error(`Shopify orderMarkAsPaid failed: ${userErrors.map((item) => item.message).join(", ")}`);
    }
  }
}
