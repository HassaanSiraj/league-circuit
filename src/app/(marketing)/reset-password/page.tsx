import Link from "next/link";
import { resetPassword } from "@/app/actions/auth";
import { verifyResetToken } from "@/lib/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return {
    title: t("auth.resetTitle"),
    description: "Set a new password for your LeagueCircuit account.",
  };
}

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const user = await verifyResetToken(token);
  const { t } = await getServerTranslation();

  if (!user || !token) {
    return (
      <AuthCard title={t("auth.linkExpired")} description={t("auth.linkExpiredDesc")}>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/forgot-password" className="font-medium text-primary hover:underline">
            {t("auth.requestNewLink")}
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("auth.greeting", { name: user.name })} description={t("auth.resetDesc")}>
      <ActionForm action={resetPassword.bind(null, token)} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="password">{t("auth.newPassword")}</Label>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirm">{t("auth.confirmPassword")}</Label>
          <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <SubmitButton>{t("auth.setNewPassword")}</SubmitButton>
      </ActionForm>
    </AuthCard>
  );
}
