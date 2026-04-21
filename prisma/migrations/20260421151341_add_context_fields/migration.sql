-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "context_description" TEXT,
ADD COLUMN     "context_price" DOUBLE PRECISION,
ADD COLUMN     "query_type" TEXT NOT NULL DEFAULT 'BUYER',
ADD COLUMN     "user_id" TEXT;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
