import { Bug, GitPullRequest } from "lucide-react";
import { submitContact } from "@/app/actions/contact";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return {
    title: t("contact.title"),
    description:
      "Get in touch with LeagueCircuit. Report bugs, suggest new features, or contact the project maintainers.",
  };
}

const GITHUB_URL = "https://github.com";

export default async function ContactPage() {
  const { t } = await getServerTranslation();

  const channels = [
    {
      icon: Bug,
      title: t("contact.bugsTitle"),
      text: t("contact.bugsText"),
      href: `${GITHUB_URL}/issues`,
      label: t("contact.bugsCta"),
    },
    {
      icon: GitPullRequest,
      title: t("contact.contributingTitle"),
      text: t("contact.contributingText"),
      href: GITHUB_URL,
      label: t("contact.contributingCta"),
    },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("contact.title")}</h1>
      <p className="mt-2 text-muted-foreground">{t("contact.subtitle")}</p>

      <div className="mt-8 grid gap-4">
        {channels.map(({ icon: Icon, title, text, href, label }) => (
          <Card key={title}>
            <CardContent className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <div>
                <h2 className="font-medium">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                <a href={href} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                  {label} →
                </a>
              </div>
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardHeader>
            <CardTitle>{t("contact.sendMessage")}</CardTitle>
            <CardDescription>{t("contact.sendMessageText")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm
              action={submitContact}
              className="grid gap-4"
              successMessage={t("contact.successMsg")}
              resetOnSuccess
            >
              {/* honeypot: hidden from humans, bots fill it and get silently dropped */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="c-name">{t("contact.nameLabel")}</Label>
                  <Input id="c-name" name="name" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="c-email">{t("contact.emailLabel")}</Label>
                  <Input id="c-email" name="email" type="email" required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-message">{t("contact.messageLabel")}</Label>
                <Textarea id="c-message" name="message" rows={5} required maxLength={5000} />
              </div>
              <SubmitButton className="justify-self-start">{t("contact.sendButton")}</SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
