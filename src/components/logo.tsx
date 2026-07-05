import Image from "next/image";
import { cn } from "@/lib/utils";

// the brand mark (public/logo.png: silver L + gold C + trophy, transparent bg)
// on a dark tile so the silver stays visible in light mode too
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-8 items-center justify-center overflow-hidden rounded-[28%] bg-gradient-to-br from-zinc-800 to-zinc-950 ring-1 ring-zinc-700/60",
        className,
      )}
    >
      <Image src="/logo.png" alt="" fill sizes="64px" className="object-contain p-1" />
    </span>
  );
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold", className)}>
      <LogoMark className={markClassName} />
      <span>
        League<span className="text-primary">Circuit</span>
      </span>
    </span>
  );
}
