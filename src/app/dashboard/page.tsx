import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";

const ROLE_HOME: Record<string, string> = {
  customer: "/dashboard/customer",
  owner: "/dashboard/owner",
  rider: "/dashboard/rider",
  admin: "/dashboard/admin",
};

export default async function DashboardIndexPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  redirect(ROLE_HOME[session.role] ?? "/dashboard/customer");
}
