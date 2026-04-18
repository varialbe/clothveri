import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { analyzeFashionImages } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.type.startsWith("image/"));

  if (files.length === 0) {
    return NextResponse.json({ error: "Bitte mindestens ein Bild hochladen." }, { status: 400 });
  }

  const preparedImages = await Promise.all(
    files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await uploadImageToCloudinary(buffer, file.name);

      return {
        cloudinaryUrl: upload.secure_url,
        base64: buffer.toString("base64"),
        mimeType: file.type || "image/jpeg"
      };
    })
  );

  const analysis = await analyzeFashionImages(
    preparedImages.map((image) => ({
      base64: image.base64,
      mimeType: image.mimeType
    }))
  );

  const product = await prisma.product.create({
    data: {
      brand: analysis.marke,
      model_season: analysis.modell_saison,
      is_authentic: analysis.is_authentic,
      authenticity_reason: analysis.authenticity_reason,
      resell_price_quick: analysis.resell_price_quick,
      resell_price_max: analysis.resell_price_max,
      category: analysis.category,
      sales_copy: analysis.sales_copy,
      images: {
        create: preparedImages.map((image) => ({
          cloudinary_url: image.cloudinaryUrl
        }))
      }
    },
    include: { images: true }
  });

  return NextResponse.json({
    product: serializeProduct(product)
  });
}
