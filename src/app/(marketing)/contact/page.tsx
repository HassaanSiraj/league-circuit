import type { Metadata } from "next";
import { Bug, GitPullRequest, Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact" };

// ponytail: update these once the repo/domain are public
const GITHUB_URL = "https://github.com";
const CONTACT_EMAIL = "hello@leaguecircuit.app";

const channels = [
  {
    icon: Bug,
    title: "Bugs & feature requests",
    text: "The fastest way to get something fixed or built — open an issue on GitHub with steps to reproduce or a short description of the idea.",
    href: `${GITHUB_URL}/issues`,
    label: "Open an issue",
  },
  {
    icon: GitPullRequest,
    title: "Contributing",
    text: "LeagueCircuit is open source under the MIT license. Fork it, improve it, and send a pull request — the README has the checks CI runs.",
    href: GITHUB_URL,
    label: "View the repository",
  },
  {
    icon: Mail,
    title: "Everything else",
    text: "Questions about running your own instance, privacy requests, or anything that doesn't fit an issue tracker.",
    href: `mailto:${CONTACT_EMAIL}`,
    label: CONTACT_EMAIL,
  },
];

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-2 text-muted-foreground">
        LeagueCircuit is a community-run open-source project. Pick the channel that fits:
      </p>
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
      </div>
    </main>
  );
}
