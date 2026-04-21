import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

export async function uploadImageToCloudinary(buffer: Buffer, filename: string) {
  // Wir holen die URL erst HIER drin
  const cloudinaryUrl = process.env.CLOUDINARY_URL;

  if (!cloudinaryUrl) {
    // Dieser Fehler kommt jetzt erst zur Laufzeit, nicht beim Build
    throw new Error("CLOUDINARY_URL is missing in environment variables");
  }

  // Konfiguration erst beim Aufruf setzen
  cloudinary.config({
    cloudinary_url: cloudinaryUrl,
    secure: true
  });

  return new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "varialbe-fashion-auth",
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
        timeout: 120000, // <--- FIX: 120 Sekunden Timeout, damit er nicht beim kleinsten Lag abbricht
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary Stream Error:", error);
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
}