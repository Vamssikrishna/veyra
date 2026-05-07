import { redirect } from "next/navigation";
import { OwnerDashboard } from "@/components/dashboard/owner-dashboard";
import { getServerSession } from "@/lib/auth/session";

export default async function OwnerDashboardPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (!["owner", "admin"].includes(session.role)) {
    redirect("/dashboard");
  }

  return <OwnerDashboard />;
}
