import { AuthMarketingShell } from "@/components/auth-marketing-shell";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <AuthMarketingShell
      eyebrow="Operator login"
      headline="Move riders with ops-grade "
      highlight="confidence."
    >
      <LoginForm />
    </AuthMarketingShell>
  );
}
