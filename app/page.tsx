import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
// Den Import von BASE_PATH kannst du hier wahrscheinlich löschen, wenn er sonst nicht gebraucht wird

export default async function Home() {
  const user = await getCurrentUser();

  // Next.js fügt das "/auth" automatisch vorne an!
  redirect(user ? "/dashboard" : "/login");
}