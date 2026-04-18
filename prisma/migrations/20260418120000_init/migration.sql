CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,

  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Product" (
  "id" TEXT NOT NULL,
  "brand" TEXT NOT NULL,
  "model_season" TEXT NOT NULL,
  "is_authentic" BOOLEAN NOT NULL,
  "authenticity_reason" TEXT NOT NULL,
  "resell_price_quick" INTEGER NOT NULL,
  "resell_price_max" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "sales_copy" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Image" (
  "id" TEXT NOT NULL,
  "product_id" TEXT NOT NULL,
  "cloudinary_url" TEXT NOT NULL,

  CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ApiKey" (
  "id" TEXT NOT NULL,
  "key_hash" TEXT NOT NULL,
  "prefix" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ApiKey_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE INDEX "Image_product_id_idx" ON "Image"("product_id");
CREATE UNIQUE INDEX "ApiKey_key_hash_key" ON "ApiKey"("key_hash");

ALTER TABLE "Image" ADD CONSTRAINT "Image_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "Product"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
