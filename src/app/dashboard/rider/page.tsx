import { redirect } from "next/navigation";
import { RiderDashboard } from "@/components/dashboard/rider-dashboard";
import { getServerSession } from "@/lib/auth/session";

export default async function RiderDashboardPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (!["rider", "admin"].includes(session.role)) {
    redirect("/dashboard");
  }

  return <RiderDashboard />;
}
