import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return {
    title: t("auth.forgotTitle"),
    description: "Recover your LeagueCircuit account password.",
  };
}

export default async function ForgotPasswordPage() {
  const { t } = await getServerTranslation();

  return (
    <AuthCard title={t("auth.forgotTitle")} description={t("auth.forgotDesc")}>
      <div className="grid gap-4">
        <ActionForm action={requestPasswordReset} className="grid gap-4" successMessage={t("auth.forgotSuccess")}>
          <div className="grid gap-2">
            <Label htmlFor="email">{t("common.email")}</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <SubmitButton>{t("auth.forgotButton")}</SubmitButton>
        </ActionForm>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="font-medium text-primary hover:underline">
            {t("common.back")}
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
