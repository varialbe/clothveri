import { NextRequest, NextResponse } from "next/server";
import { verifyApiKey } from "@/lib/api-keys";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const authorization = request.headers.get("authorization");
  const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
  const apiKey = bearerToken ?? request.headers.get("x-api-key");

  if (!(await verifyApiKey(apiKey))) {
    return NextResponse.json({ error: "API-Key fehlt oder ist ungültig." }, { status: 401 });
  }

  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true }
  });

  if (!product) {
    return NextResponse.json({ error: "Produkt nicht gefunden." }, { status: 404 });
  }

  return NextResponse.json({
    product: serializeProduct(product)
  });
}
