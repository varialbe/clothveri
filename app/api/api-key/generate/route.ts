import { NextResponse } from "next/server";
import { createRawApiKey, hashApiKey } from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  const apiKey = createRawApiKey();

  await prisma.apiKey.create({
    data: {
      key_hash: hashApiKey(apiKey),
      prefix: apiKey.slice(0, 12)
    }
  });

  return NextResponse.json({
    apiKey,
    hint: "Der Key wird nur einmal vollständig angezeigt."
  });
}
