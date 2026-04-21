import { notFound } from "next/navigation";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BASE_PATH } from "@/lib/base-path";

export const dynamic = "force-dynamic";
export default async function CertificatePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true }
  });

  if (!product) {
    notFound();
  }

  return (
    <main className="certificate-shell">
      <section className="certificate">
        <div className="certificate-copy">
          <div className="mark">
            <ShieldCheck size={18} />
            <span>VARIALBE AUTH</span>
          </div>
          <p className="eyebrow">Certificate of Authenticity</p>
          <h1>{product.brand}</h1>
          <h2>{product.model_season}</h2>
          <div className={product.is_authentic ? "seal verified" : "seal review"}>
            <BadgeCheck size={30} />
            <span>{product.is_authentic ? "KI Verified" : "Manual Review"}</span>
          </div>
          <p>{product.authenticity_reason}</p>
          <dl className="cert-details">
            <div>
              <dt>Kategorie</dt>
              <dd>{product.category}</dd>
            </div>
            <div>
              <dt>Schneller Verkauf</dt>
              <dd>{product.resell_price_quick} EUR</dd>
            </div>
            <div>
              <dt>Maximalpreis</dt>
              <dd>{product.resell_price_max} EUR</dd>
            </div>
            <div>
              <dt>Zertifikat-ID</dt>
              <dd>{product.id}</dd>
            </div>
          </dl>
        </div>

<div className="certificate-gallery">
  {product.images.map((image) => {
    const filename = image.cloudinary_url.split('/').pop();
    
    return (
      <div className="image-container" key={image.id}>
        <img 
          alt={`${product.brand} Scan`} 
          /* VORHER: src={`auth/api/images/${filename}`} */
          /* NACHHER: */
          src={`${BASE_PATH}/api/images/${filename}`} 
        />
      </div>
    );
  })}
</div>
      </section>
    </main>
  );
}
