import Link from "next/link";
import { Gamepad2, LayoutDashboard, LogOut, Trophy, User, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminMobileNav } from "./mobile-nav";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/teams", label: "Teams", icon: Users },
  { href: "/admin/players", label: "Players", icon: User },
  { href: "/admin/games", label: "Games", icon: Gamepad2 },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      {/* mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/90 px-4 py-2 backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <AdminMobileNav />
          <Link href="/admin">
            <Logo markClassName="size-6" className="text-sm" />
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <form action={logout}>
            <Button variant="ghost" size="sm">
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </header>

      <aside className="hidden w-56 shrink-0 flex-col border-r bg-sidebar p-4 md:flex">
        <Link href="/admin" className="mb-6 px-2">
          <Logo markClassName="size-7" />
        </Link>
        <nav className="grid gap-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-2">
          <div className="flex items-center justify-between px-2">
            <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
            <ThemeToggle />
          </div>
          <form action={logout}>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2">
              <LogOut className="size-4" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-x-auto p-4 sm:p-6">{children}</main>
    </div>
  );
}
