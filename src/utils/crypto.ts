import crypto from "crypto";

export function createBasicAuthHeader(username: string, password = ""): string {
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}

export function sha512(input: string): string {
  return crypto.createHash("sha512").update(input).digest("hex");
}
