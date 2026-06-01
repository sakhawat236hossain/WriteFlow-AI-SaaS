import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import DashboardShell from "@/components/DashboardShell";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 1. Check session
  const session = await auth();
  if (!session || !session.user) {
    redirect("/login");
  }

  // 2. Fetch fresh database record to check ban status and roles syncing
  await connectToDatabase();
  const dbUser = await User.findById(session.user.id).lean();

  if (!dbUser) {
    redirect("/login");
  }

  // Security gate: Block banned users instantly
  if (dbUser.status === "Banned") {
    redirect("/login?error=Your account has been suspended by an administrator.");
  }

  // Prepare a safe user details transfer object
  const safeUser = {
    id: dbUser._id.toString(),
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    avatar: dbUser.avatar || "/avatars/default.png",
  };

  return <DashboardShell user={safeUser}>{children}</DashboardShell>;
}
