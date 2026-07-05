import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, GitBranch, GitPullRequest, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getServerTranslation } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Open Source & Collaboration",
  description:
    "LeagueCircuit is 100% open source and built for the community. We welcome developers, designers, and tournament organizers to collaborate with us.",
};

const repoUrl = "https://github.com/Hassan01-dev/league-circuit";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export default async function OpenSourcePage() {
  const { t } = await getServerTranslation();

  const collaborationWays = [
    {
      icon: GitPullRequest,
      title: "Code Contributions",
      description:
        "Fix open bugs, implement new features, or optimize existing logic. We welcome pull requests of all sizes.",
    },
    {
      icon: Languages,
      title: "Localization",
      description:
        "Help us translate LeagueCircuit into more languages. The app supports English, German, French, and Chinese out-of-the-box.",
    },
    {
      icon: BookOpen,
      title: "Documentation",
      description:
        "Improve our setup guides, write tutorials, or add helpful inline comments to make onboarding easier for new developers.",
    },
  ];

  const techStack = [
    { name: "Next.js 16", desc: "App Router, Server Actions, React 19, and optimized metadata" },
    { name: "Prisma 7 & Postgres", desc: "Modern type-safe database schemas with Supabase connection pooling" },
    {
      name: "Tailwind CSS v4 & shadcn/ui",
      desc: "A sleek, dark-first UI with Space Grotesk and Chakra Petch typography",
    },
    { name: "Deno WebSocket Relay", desc: "AES-256-GCM encrypted realtime spectator updates" },
  ];

  return (
    <main className="relative flex-1">
      {/* background gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,--theme(--color-primary/15%),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-5xl px-6 py-12 sm:py-20">
        {/* hero */}
        <div className="flex flex-col items-center gap-6 text-center">
          <Link
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
          >
            <GithubIcon className="size-3.5" />
            <span>github.com/Hassan01-dev/league-circuit</span>
          </Link>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl text-gradient">
            {t("marketing.openSourceTitle")}
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground leading-relaxed">{t("marketing.openSourceSubtitle")}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href={repoUrl} target="_blank" rel="noopener noreferrer" />}
            >
              <GithubIcon className="mr-2 size-5" />
              {t("marketing.viewOnGithub")}
            </Button>
          </div>
        </div>

        {/* image banner */}
        <div className="mt-12 overflow-hidden rounded-xl border bg-card shadow-2xl transition-all duration-300 hover:border-primary/30">
          <Image
            src="/open-source-collaboration.jpg"
            alt="Open Source Collaboration Map"
            width={1200}
            height={675}
            className="aspect-[16/9] w-full object-cover"
            priority
          />
        </div>

        {/* collaboration methods */}
        <section className="mt-20 border-t pt-16">
          <h2 className="mb-2 text-center text-3xl font-semibold tracking-tight">
            {t("marketing.collaborationTitle")}
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-sm text-muted-foreground">
            {t("marketing.collaborationIntro")}
          </p>
          <div className="grid gap-6 sm:grid-cols-3">
            {collaborationWays.map(({ icon: Icon, title, description }, idx) => (
              <Card key={idx} className="transition-transform duration-300 hover:-translate-y-1">
                <CardContent className="flex flex-col gap-3.5 p-6">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-medium">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* tech stack */}
        <section className="mt-20 border-t pt-16">
          <div className="rounded-xl border bg-card/30 p-8 sm:p-12">
            <div className="grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">Under the Hood</span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight">{t("marketing.techStackTitle")}</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  LeagueCircuit is built with a modern, high-performance web stack. If you love clean TypeScript, fast
                  page loads, type-safe database queries, and lightweight sockets, you will feel right at home in our
                  codebase.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="https://github.com/Hassan01-dev/league-circuit/blob/main/CONTRIBUTING.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Read Contribution Guide &rarr;
                  </Link>
                </div>
              </div>
              <div className="grid gap-4">
                {techStack.map(({ name, desc }, idx) => (
                  <div
                    key={idx}
                    className="flex gap-4 border-l-2 border-primary/20 pl-4 transition-colors hover:border-primary"
                  >
                    <div>
                      <h4 className="font-semibold text-foreground">{name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* bottom CTA */}
        <section className="mt-24 text-center">
          <h2 className="text-2xl font-semibold">Ready to jump in?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Fork the repository, explore the issues board, and join other developers.
          </p>
          <Button
            size="default"
            className="mt-6"
            nativeButton={false}
            render={<Link href={repoUrl} target="_blank" rel="noopener noreferrer" />}
          >
            <GitBranch className="mr-2 size-4" />
            Clone & Contribute
          </Button>
        </section>
      </div>
    </main>
  );
}
