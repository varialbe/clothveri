export type SerializedImage = {
  id: string;
  product_id: string;
  cloudinary_url: string;
};

export type SerializedProduct = {
  id: string;
  brand: string;
  model_season: string;
  is_authentic: boolean;
  authenticity_reason: string;
  resell_price_quick: number;
  resell_price_max: number;
  category: string;
  sales_copy: string;
  created_at: string;
  images: SerializedImage[];
};
