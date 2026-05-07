import { redirect } from "next/navigation";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";
import { getServerSession } from "@/lib/auth/session";

export default async function CustomerDashboardPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (!["customer", "admin"].includes(session.role)) {
    redirect("/dashboard");
  }

  return <CustomerDashboard />;
}
