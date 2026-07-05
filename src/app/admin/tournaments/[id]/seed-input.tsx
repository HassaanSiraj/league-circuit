"use client";

import { useTransition } from "react";
import { setSeed } from "@/app/actions/tournaments";
import { Input } from "@/components/ui/input";

export function SeedInput({ tournamentTeamId, seed }: { tournamentTeamId: string; seed: number | null }) {
  const [, start] = useTransition();
  return (
    <Input
      type="number"
      min={1}
      defaultValue={seed ?? ""}
      className="w-16 text-right"
      aria-label="Seed"
      onBlur={(e) => start(() => setSeed(tournamentTeamId, Number(e.target.value)))}
    />
  );
}
