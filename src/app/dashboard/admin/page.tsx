import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { getServerSession } from "@/lib/auth/session";

export default async function AdminDashboardPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminDashboard />;
}
