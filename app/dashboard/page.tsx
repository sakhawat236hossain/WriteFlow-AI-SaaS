import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  // Route protection
  if (!session || !session.user) {
    redirect("/login");
  }

  // Redirect users dynamically according to their database roles
  if (session.user.role === "ADMIN") {
    redirect("/dashboard/admin/analytics");
  } else {
    redirect("/dashboard/user/documents");
  }
}
