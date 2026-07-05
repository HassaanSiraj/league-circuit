"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, GitPullRequest, LayoutDashboard, Menu, Trophy, User, UserCog, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

import { useTranslation } from "@/components/language-provider";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  const nav = [
    { href: "/admin", label: t("common.dashboard"), icon: LayoutDashboard },
    { href: "/admin/tournaments", label: t("common.tournaments"), icon: Trophy },
    { href: "/admin/teams", label: t("common.teams"), icon: Users },
    { href: "/admin/players", label: t("common.players"), icon: User },
    { href: "/admin/games", label: t("common.games"), icon: Gamepad2 },
    { href: "/admin/profile", label: t("common.profile"), icon: UserCog },
    { href: "/open-source", label: t("common.openSource"), icon: GitPullRequest },
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Open menu">
            <Menu className="size-5" />
          </Button>
        }
      />
      <SheetContent side="left" className="w-64">
        <SheetHeader>
          <SheetTitle>
            <Logo markClassName="size-6" className="text-sm" />
          </SheetTitle>
        </SheetHeader>
        <nav className="grid gap-1 px-2">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
