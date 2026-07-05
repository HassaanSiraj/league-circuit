import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getServerTranslation } from "@/lib/i18n";
import { LanguageSelector } from "@/components/language-selector";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  const { t } = await getServerTranslation();

  const footerLinks = [
    { href: "/contact", label: t("marketing.contact") },
    { href: "/privacy", label: t("marketing.privacy") },
    { href: "/terms", label: t("marketing.terms") },
    { href: "https://github.com", label: t("marketing.github") },
  ];

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/#features"
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
            >
              {t("marketing.features")}
            </Link>
            <Link
              href="/#formats"
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
            >
              {t("marketing.formats")}
            </Link>
            <Link
              href="/contact"
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
            >
              {t("marketing.contact")}
            </Link>
            <ThemeToggle className="ml-1" />
            <LanguageSelector className="ml-1" />
            {admin ? (
              <Button size="sm" className="ml-1" nativeButton={false} render={<Link href="/admin" />}>
                <LayoutDashboard className="size-3.5" /> {t("common.dashboard")}
              </Button>
            ) : (
              <Button size="sm" className="ml-1" nativeButton={false} render={<Link href="/login" />}>
                {t("common.signIn")}
              </Button>
            )}
          </nav>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
          <div>
            <Logo className="text-sm" markClassName="size-6" />
            <p className="mt-1 text-xs text-muted-foreground">{t("marketing.footerText")}</p>
          </div>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            {footerLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
