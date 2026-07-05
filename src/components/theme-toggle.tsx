"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle({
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
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* CSS-driven swap - correct on first paint without a mounted-state dance */}
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
      {showLabel && <span className="ml-1.5 capitalize">{resolvedTheme === "dark" ? "dark" : "light"}</span>}
    </Button>
  );
}
