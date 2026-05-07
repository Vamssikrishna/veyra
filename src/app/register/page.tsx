import { AuthMarketingShell } from "@/components/auth-marketing-shell";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const raw = params.role ?? "customer";
  const role =
    raw === "owner" || raw === "rider" || raw === "customer" ? raw : "customer";

  return (
    <AuthMarketingShell
      eyebrow="Onboarding"
      headline="Spin up your "
      highlight="mobility workspace."
    >
      <RegisterForm defaultRole={role} />
    </AuthMarketingShell>
  );
}
