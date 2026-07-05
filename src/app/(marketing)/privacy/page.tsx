import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: July 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>What LeagueCircuit is</h2>
          <p className="mt-2">
            LeagueCircuit is an open-source tournament management platform. Tournament organizers (admins) create
            tournaments and enter the data; spectators watch through public links without creating an account.
          </p>
        </section>

        <section>
          <h2>Data we store</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>Organizer accounts</strong> — email, name, and a salted password hash. Passwords are never stored
              in plain text.
            </li>
            <li>
              <strong>Tournament data</strong> — team names, player names and optional details (nickname, email,
              country, avatar), match results, and statistics. This data is entered by tournament organizers, who are
              responsible for having the players&apos; consent.
            </li>
            <li>
              <strong>Images</strong> — avatars, team logos, and banners uploaded by organizers are stored on
              Cloudinary.
            </li>
          </ul>
        </section>

        <section>
          <h2>Cookies</h2>
          <p className="mt-2">
            We set two kinds of cookies, both strictly functional: a session cookie for signed-in organizers, and an
            access cookie for viewers who unlock a private tournament with its password. There are no advertising,
            analytics, or third-party tracking cookies.
          </p>
        </section>

        <section>
          <h2>What we don&apos;t do</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>No ads, no selling or sharing of data with third parties.</li>
            <li>No behavioral tracking or profiling.</li>
            <li>
              Realtime score events are end-to-end encrypted per tournament — the relay server only ever handles
              ciphertext and stores nothing.
            </li>
          </ul>
        </section>

        <section>
          <h2>Public visibility</h2>
          <p className="mt-2">
            Public tournaments — including team names, player names/nicknames, and results — are visible to anyone with
            the link. Private tournaments require the viewer password the organizer sets. If you are a player and want
            your information removed, contact your tournament organizer, or reach us via the contact page.
          </p>
        </section>

        <section>
          <h2>Self-hosting</h2>
          <p className="mt-2">
            LeagueCircuit is open source; anyone can run their own instance. This policy applies to this instance only —
            self-hosted instances are operated by, and are the responsibility of, whoever runs them.
          </p>
        </section>

        <section>
          <h2>Changes</h2>
          <p className="mt-2">
            If this policy changes, the date above is updated. Significant changes will be noted in the project&apos;s
            release notes.
          </p>
        </section>
      </div>
    </main>
  );
}
