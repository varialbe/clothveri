import crypto from "crypto";
import { prisma } from "@/lib/prisma";

function getSecret() {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET is missing");
  }

  return secret;
}

export function createRawApiKey() {
  return `vfa_${crypto.randomBytes(32).toString("base64url")}`;
}

export function hashApiKey(apiKey: string) {
  return crypto.createHmac("sha256", getSecret()).update(apiKey).digest("hex");
}

export async function verifyApiKey(apiKey: string | null) {
  if (!apiKey) {
    return false;
  }

  const key = await prisma.apiKey.findUnique({
    where: { key_hash: hashApiKey(apiKey) }
  });

  return Boolean(key);
}
