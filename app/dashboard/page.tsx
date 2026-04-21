import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { BASE_PATH } from "@/lib/base-path";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login`);
  }

  const products = await prisma.product.findMany({
    include: { images: true },
    orderBy: { created_at: "desc" }
  });

  return <DashboardClient initialProducts={products.map(serializeProduct)} username={user.username} />;
}
