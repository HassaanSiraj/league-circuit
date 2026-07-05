"use client";

import { useTranslation } from "@/components/language-provider";
import { type Locale, localeNames } from "@/lib/i18n/config";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function LanguageSelector({
  className,
  variant = "ghost",
  size = "icon-sm",
  showLabel = false,
}: {
  className?: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
  showLabel?: boolean;
}) {
  const { locale, setLocale, isPending } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant={variant} size={size} className={className} aria-label="Change language" disabled={isPending}>
            <Globe className="size-4" />
            {showLabel && <span className="ml-1.5">{localeNames[locale]}</span>}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-[120px]">
        {(Object.keys(localeNames) as Locale[]).map((loc) => (
          <DropdownMenuItem
            key={loc}
            onClick={() => setLocale(loc)}
            className={locale === loc ? "font-bold text-primary" : ""}
          >
            {localeNames[loc]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
