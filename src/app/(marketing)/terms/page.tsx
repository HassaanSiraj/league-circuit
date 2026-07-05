import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Terms of service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: July 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>The service</h2>
          <p className="mt-2">
            LeagueCircuit lets organizers host and manage tournaments and lets spectators watch them. The software is
            open source under the MIT license and the service is provided free of charge, &quot;as is&quot;, without
            warranty of any kind.
          </p>
        </section>

        <section>
          <h2>Organizer responsibilities</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Only add players and teams with their knowledge and consent.</li>
            <li>Keep your account credentials and private-tournament passwords safe.</li>
            <li>You are responsible for the content of your tournaments — names, images, rules, and descriptions.</li>
          </ul>
        </section>

        <section>
          <h2>Acceptable use</h2>
          <p className="mt-2">
            Don&apos;t use the service to host unlawful content, harass people, impersonate others, or attempt to
            disrupt the platform (including probing the realtime relay or other users&apos; tournaments). We may remove
            content or accounts that break these rules.
          </p>
        </section>

        <section>
          <h2>Liability</h2>
          <p className="mt-2">
            To the maximum extent permitted by law, the operators and contributors of LeagueCircuit are not liable for
            any damages arising from the use of, or inability to use, the service — including data loss, disputes over
            match results, or prize distribution. Tournament prizes are entirely between organizers and participants.
          </p>
        </section>

        <section>
          <h2>Changes</h2>
          <p className="mt-2">
            We may update these terms; the date above reflects the latest revision. Continued use of the service after a
            change means you accept the updated terms.
          </p>
        </section>
      </div>
    </main>
  );
}
