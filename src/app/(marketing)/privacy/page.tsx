import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return {
    title: t("privacy.title"),
    description:
      "LeagueCircuit's privacy policy. Learn how we handle your personal data and respect organizer and spectator privacy.",
  };
}

export default async function PrivacyPage() {
  const { t } = await getServerTranslation();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{t("privacy.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("privacy.lastUpdated")}</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>{t("privacy.sec1Title")}</h2>
          <p className="mt-2">{t("privacy.sec1Text")}</p>
        </section>

        <section>
          <h2>{t("privacy.sec2Title")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>{t("privacy.sec2Item1")}</li>
            <li>{t("privacy.sec2Item2")}</li>
            <li>{t("privacy.sec2Item3")}</li>
          </ul>
        </section>

        <section>
          <h2>{t("privacy.sec3Title")}</h2>
          <p className="mt-2">{t("privacy.sec3Text")}</p>
        </section>

        <section>
          <h2>{t("privacy.sec4Title")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>{t("privacy.sec4Item1")}</li>
            <li>{t("privacy.sec4Item2")}</li>
            <li>{t("privacy.sec4Item3")}</li>
          </ul>
        </section>

        <section>
          <h2>{t("privacy.sec5Title")}</h2>
          <p className="mt-2">{t("privacy.sec5Text")}</p>
        </section>

        <section>
          <h2>{t("privacy.sec6Title")}</h2>
          <p className="mt-2">{t("privacy.sec6Text")}</p>
        </section>

        <section>
          <h2>{t("privacy.sec7Title")}</h2>
          <p className="mt-2">{t("privacy.sec7Text")}</p>
        </section>
      </div>
    </main>
  );
}
