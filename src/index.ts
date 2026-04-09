import "dotenv/config";
import { createApp } from "./server";
import { config } from "./utils/config";

const app = createApp();

app.listen(config.port, () => {
  console.log(`Shopify payment gateway bridge listening on port ${config.port}`);
});
