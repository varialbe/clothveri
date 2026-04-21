import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  // Await params in Next.js 15+ (falls du App Router nutzt)
  const { filename } = await params; 
  
  // Zeigt direkt auf deinen "uploads" Ordner im Projekt-Root
  const filePath = path.join(process.cwd(), "public", "uploads", filename);
  try {
    const fileBuffer = await fs.readFile(filePath);
    
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=0, must-revalidate", // Kein Caching, immer live laden!
      },
    });
  } catch (error) {
    return new NextResponse("Bild nicht gefunden", { status: 404 });
  }
}
