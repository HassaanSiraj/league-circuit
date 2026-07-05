import Image from "next/image";
import Link from "next/link";
import { Home, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12 text-center select-none relative overflow-hidden">
      {/* Background radial glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_at_top,--theme(--color-primary/10%),transparent_65%)]" />

      <div className="stagger relative z-10 max-w-lg space-y-6">
        {/* Cyber-styled image wrapper with glow and lift animation */}
        <div className="animate-rise relative mx-auto aspect-square w-72 overflow-hidden rounded-2xl border border-primary/20 bg-card p-1 shadow-[0_0_50px_-12px_var(--color-primary)] sm:w-80">
          <Image
            src="/not-found.jpg"
            alt="404 - Lost Connection"
            fill
            className="rounded-xl object-cover opacity-90 transition-transform duration-500 hover:scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none" />
        </div>

        {/* Dynamic header and explanation */}
        <div className="space-y-2">
          <h1 className="animate-rise font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            CONNECTION <span className="text-gradient">LOST</span>
          </h1>
          <p className="animate-rise text-sm text-muted-foreground px-4">
            The server could not establish a connection to the requested arena. The segment might have been moved,
            decommissioned, or never initialized.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="animate-rise flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" nativeButton={false} render={<Link href="/" />}>
            <Home className="size-4" /> Return to Base
          </Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/contact" />}>
            <Swords className="size-4" /> Contact Support
          </Button>
        </div>
      </div>
    </div>
  );
}
