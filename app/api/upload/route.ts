import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { analyzeFashionImages } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import sharp from "sharp";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Konfiguration für den Speicherort
const UPLOAD_DIR = path.join(process.cwd(), "public/uploads");

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const queryType = (formData.get("queryType") as "BUYER" | "SELLER") || "BUYER";
    const contextDescription = (formData.get("contextDescription") as string) || "";
    const priceRaw = formData.get("contextPrice");
    const contextPrice = priceRaw && !isNaN(Number(priceRaw)) ? parseFloat(priceRaw as string) : undefined;

    const files = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.type.startsWith("image/"));

    if (files.length === 0) {
      return NextResponse.json({ error: "Bitte mindestens ein Bild hochladen." }, { status: 400 });
    }

    // Sicherstellen, dass der Upload-Ordner existiert
    await mkdir(UPLOAD_DIR, { recursive: true });

    const preparedImages = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        
        // --- BILDVERARBEITUNG MIT SHARP ---
        const fileName = `${uuidv4()}.webp`; // Wir speichern alles als WebP (beste Kompression)
        const filePath = path.join(UPLOAD_DIR, fileName);
        
        const processedImageBuffer = await sharp(buffer)
          .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80 }) // 80% Qualität ist für AI & Auge top
          .toBuffer();

        // Lokal speichern
        await writeFile(filePath, processedImageBuffer);

        return {
          localUrl: `/uploads/${fileName}`,
          base64: processedImageBuffer.toString("base64"),
          mimeType: "image/webp"
        };
      })
    );

    // --- GEMINI ANALYSE ---
    // Wir nutzen hier die bereits komprimierten Bilder (spart Bandbreite zur API!)
    const analysis = await analyzeFashionImages(
      preparedImages.map((img) => ({
        base64: img.base64,
        mimeType: img.mimeType
      })),
      queryType,
      contextPrice,
      contextDescription
    );

    // --- DB SPEICHERN ---
    const product = await prisma.product.create({
      data: {
        user_id: user.id,
        query_type: queryType,
        context_price: contextPrice,
        context_description: contextDescription,
        brand: analysis.marke,
        model_season: analysis.modell_saison,
        is_authentic: analysis.is_authentic,
        authenticity_reason: analysis.authenticity_reason,
        resell_price_quick: analysis.resell_price_quick,
        resell_price_max: analysis.resell_price_max,
        category: analysis.category,
        sales_copy: analysis.sales_copy,
        images: {
          create: preparedImages.map((img) => ({
            // Falls dein Prisma-Schema noch cloudinary_url heißt, 
            // kannst du es hier mappen oder das Schema anpassen
            cloudinary_url: img.localUrl 
          }))
        }
      },
      include: { images: true }
    });

    return NextResponse.json({
      product: serializeProduct(product)
    });

  } catch (error) {
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Fehler beim Verarbeiten der Bilder." }, { status: 500 });
  }
}