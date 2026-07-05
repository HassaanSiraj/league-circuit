import { getServerTranslation } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getServerTranslation();
  return {
    title: t("terms.title"),
    description:
      "LeagueCircuit's terms of service. Understand the rules, rights, and responsibilities when using our esports tournament management platform.",
  };
}

export default async function TermsPage() {
  const { t } = await getServerTranslation();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{t("terms.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("terms.lastUpdated")}</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>{t("terms.sec1Title")}</h2>
          <p className="mt-2">{t("terms.sec1Text")}</p>
        </section>

        <section>
          <h2>{t("terms.sec2Title")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>{t("terms.sec2Item1")}</li>
            <li>{t("terms.sec2Item2")}</li>
            <li>{t("terms.sec2Item3")}</li>
          </ul>
        </section>

        <section>
          <h2>{t("terms.sec3Title")}</h2>
          <p className="mt-2">{t("terms.sec3Text")}</p>
        </section>

        <section>
          <h2>{t("terms.sec4Title")}</h2>
          <p className="mt-2">{t("terms.sec4Text")}</p>
        </section>

        <section>
          <h2>{t("terms.sec5Title")}</h2>
          <p className="mt-2">{t("terms.sec5Text")}</p>
        </section>
      </div>
    </main>
  );
}
