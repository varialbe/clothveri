import { redirect } from "next/navigation";
import LoginPanel from "@/components/LoginPanel";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    // Next.js macht aus "/dashboard" automatisch "/auth/dashboard"
    redirect("/dashboard"); 
  }

  return <LoginPanel />;
}