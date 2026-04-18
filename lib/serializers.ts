import type { Image, Product } from "@prisma/client";
import type { SerializedProduct } from "@/lib/types";

type ProductWithImages = Product & {
  images: Image[];
};

export function serializeProduct(product: ProductWithImages): SerializedProduct {
  return {
    id: product.id,
    brand: product.brand,
    model_season: product.model_season,
    is_authentic: product.is_authentic,
    authenticity_reason: product.authenticity_reason,
    resell_price_quick: product.resell_price_quick,
    resell_price_max: product.resell_price_max,
    category: product.category,
    sales_copy: product.sales_copy,
    created_at: product.created_at.toISOString(),
    images: product.images.map((image) => ({
      id: image.id,
      product_id: image.product_id,
      cloudinary_url: image.cloudinary_url
    }))
  };
}
