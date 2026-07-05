import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const footerLinks = [
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "https://github.com", label: "GitHub" },
];

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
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
              Features
            </Link>
            <Link
              href="/#formats"
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
            >
              Formats
            </Link>
            <Link
              href="/contact"
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
            >
              Contact
            </Link>
            <ThemeToggle className="ml-1" />
            {admin ? (
              <Button size="sm" className="ml-1" nativeButton={false} render={<Link href="/admin" />}>
                <LayoutDashboard className="size-3.5" /> Dashboard
              </Button>
            ) : (
              <Button size="sm" className="ml-1" nativeButton={false} render={<Link href="/login" />}>
                Sign in
              </Button>
            )}
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
          <div>
            <Logo className="text-sm" markClassName="size-6" />
            <p className="mt-1 text-xs text-muted-foreground">Open-source tournament management for any game.</p>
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
