"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFAULT_BR_POINTS, DEFAULT_H2H_POINTS, type BrPointsConfig, type H2hPointsConfig } from "@/lib/formats";

// ── Preset systems ────────────────────────────────────────────────────────────

interface BrPreset {
  label: string;
  description: string;
  config: BrPointsConfig;
}

const BR_PRESETS: BrPreset[] = [
  {
    label: "PUBG Esports",
    description: "Official PUBG esports formula",
    config: { placementPoints: [10, 6, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0], killPoints: 1 },
  },
  {
    label: "PMGO 2026",
    description: "PUBG Mobile Global Open",
    config: { placementPoints: [12, 9, 8, 7, 6, 5, 4, 3, 2, 2, 1, 1, 0, 0, 0, 0], killPoints: 1 },
  },
  {
    label: "Classic BR",
    description: "Standard battle royale",
    config: DEFAULT_BR_POINTS,
  },
  {
    label: "Aggressive",
    description: "Kill-heavy — high kill multiplier",
    config: { placementPoints: [10, 7, 5, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], killPoints: 2 },
  },
  {
    label: "Placement Only",
    description: "Kills give no points",
    config: { placementPoints: [15, 12, 10, 8, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0], killPoints: 0 },
  },
];

// ── BR Editor ─────────────────────────────────────────────────────────────────

function BrEditor({ value, onChange }: { value: BrPointsConfig; onChange: (v: BrPointsConfig) => void }) {
  const [activePreset, setActivePreset] = useState<string | null>(null);

  function applyPreset(preset: BrPreset) {
    setActivePreset(preset.label);
    onChange({ ...preset.config });
  }

  function setPlacement(idx: number, pts: number) {
    const next = [...value.placementPoints];
    next[idx] = isNaN(pts) ? 0 : pts;
    setActivePreset(null);
    onChange({ ...value, placementPoints: next });
  }

  function addSlot() {
    onChange({ ...value, placementPoints: [...value.placementPoints, 0] });
    setActivePreset(null);
  }

  function removeSlot() {
    if (value.placementPoints.length <= 1) return;
    onChange({ ...value, placementPoints: value.placementPoints.slice(0, -1) });
    setActivePreset(null);
  }

  function setKillPoints(v: number) {
    setActivePreset(null);
    onChange({ ...value, killPoints: isNaN(v) ? 0 : v });
  }

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Presets</Label>
        <div className="flex flex-wrap gap-2">
          {BR_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              title={p.description}
              onClick={() => applyPreset(p)}
              className={[
                "rounded-md border px-3 py-1 text-xs font-medium transition-colors",
                activePreset === p.label
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground",
              ].join(" ")}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kill points */}
      <div className="flex items-center gap-3">
        <Label htmlFor="kp" className="w-32 shrink-0 text-sm">
          Kill points
        </Label>
        <Input
          id="kp"
          type="number"
          min={0}
          step={0.5}
          className="w-24"
          value={value.killPoints}
          onChange={(e) => setKillPoints(parseFloat(e.target.value))}
        />
        <span className="text-xs text-muted-foreground">pts per kill</span>
      </div>

      {/* Placement table */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">
            Placement points ({value.placementPoints.length} slots)
          </Label>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={removeSlot}
              disabled={value.placementPoints.length <= 1}
            >
              <Minus className="size-3" />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" onClick={addSlot}>
              <Plus className="size-3" />
            </Button>
          </div>
        </div>

        <div
          className="grid gap-1.5 rounded-lg border bg-muted/30 p-3"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))" }}
        >
          {value.placementPoints.map((pts, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-muted-foreground font-mono">
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
              </span>
              <Input
                type="number"
                min={0}
                className="h-8 w-full px-1 text-center text-sm tabular-nums"
                value={pts}
                onChange={(e) => setPlacement(i, parseInt(e.target.value, 10))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Live preview */}
      <div className="rounded-lg border bg-muted/20 p-3 text-xs">
        <p className="mb-2 font-medium text-muted-foreground">Preview: winner scoring</p>
        <div className="flex gap-4">
          <span>
            🥇 1st + 5 kills = <strong>{value.placementPoints[0] + 5 * value.killPoints} pts</strong>
          </span>
          <span>
            🥈 2nd + 3 kills = <strong>{(value.placementPoints[1] ?? 0) + 3 * value.killPoints} pts</strong>
          </span>
          <span>
            #5 + 10 kills = <strong>{(value.placementPoints[4] ?? 0) + 10 * value.killPoints} pts</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

// ── H2H Editor ────────────────────────────────────────────────────────────────

const H2H_PRESETS = [
  { label: "Football (3-1-0)", config: { win: 3, draw: 1, loss: 0 } },
  { label: "Hockey (2-1-0)", config: { win: 2, draw: 1, loss: 0 } },
  { label: "Win/Loss only", config: { win: 1, draw: 0, loss: 0 } },
];

function H2hEditor({ value, onChange }: { value: H2hPointsConfig; onChange: (v: H2hPointsConfig) => void }) {
  const [activePreset, setActivePreset] = useState<string | null>(null);

  function field(key: keyof H2hPointsConfig, raw: string) {
    const n = parseInt(raw, 10);
    setActivePreset(null);
    onChange({ ...value, [key]: isNaN(n) ? 0 : n });
  }

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Presets</Label>
        <div className="flex flex-wrap gap-2">
          {H2H_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setActivePreset(p.label);
                onChange(p.config);
              }}
              className={[
                "rounded-md border px-3 py-1 text-xs font-medium transition-colors",
                activePreset === p.label
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground",
              ].join(" ")}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(["win", "draw", "loss"] as const).map((k) => (
          <div key={k} className="grid gap-2">
            <Label htmlFor={`h2h-${k}`} className="capitalize text-sm">
              {k}
            </Label>
            <div className="relative">
              <Input
                id={`h2h-${k}`}
                type="number"
                min={0}
                value={value[k]}
                onChange={(e) => field(k, e.target.value)}
                className="pr-8"
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                pts
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Preview */}
      <div className="rounded-lg border bg-muted/20 p-3 text-xs">
        <p className="mb-2 font-medium text-muted-foreground">Preview: 10 matches played</p>
        <div className="flex gap-4">
          <span>
            7W-2D-1L → <strong>{7 * value.win + 2 * value.draw + 1 * value.loss} pts</strong>
          </span>
          <span>
            5W-0D-5L → <strong>{5 * value.win} pts</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Public component ──────────────────────────────────────────────────────────

type GameKind = "BATTLE_ROYALE" | "HEAD_TO_HEAD" | "FREE_FOR_ALL";

interface PointsConfigEditorProps {
  /** Field name for the hidden JSON input (defaults to "pointsConfig") */
  name?: string;
  /** The game kind — drives which editor is shown */
  gameKind: GameKind;
  /** Existing JSON value (parsed object) */
  defaultValue?: unknown;
  /** Label shown above the editor block */
  label?: string;
}

export function PointsConfigEditor({ name = "pointsConfig", gameKind, defaultValue, label }: PointsConfigEditorProps) {
  const isBr = gameKind === "BATTLE_ROYALE" || gameKind === "FREE_FOR_ALL";

  const [brConfig, setBrConfig] = useState<BrPointsConfig>(() => {
    if (isBr && defaultValue && typeof defaultValue === "object") {
      const v = defaultValue as Partial<BrPointsConfig>;
      if (Array.isArray(v.placementPoints))
        return { placementPoints: v.placementPoints, killPoints: v.killPoints ?? 1 };
    }
    return { ...DEFAULT_BR_POINTS };
  });

  const [h2hConfig, setH2hConfig] = useState<H2hPointsConfig>(() => {
    if (!isBr && defaultValue && typeof defaultValue === "object") {
      const v = defaultValue as Partial<H2hPointsConfig>;
      if (typeof v.win === "number") return { win: v.win, draw: v.draw ?? 0, loss: v.loss ?? 0 };
    }
    return { ...DEFAULT_H2H_POINTS };
  });

  // Re-sync if the parent changes gameKind (e.g. dropdown in GameForm).
  // Canonical React pattern: store previous prop in state and reset synchronously during render.
  const [prevGameKind, setPrevGameKind] = useState(gameKind);
  if (prevGameKind !== gameKind) {
    setPrevGameKind(gameKind);
    if (isBr) setBrConfig({ ...DEFAULT_BR_POINTS });
    else setH2hConfig({ ...DEFAULT_H2H_POINTS });
  }

  const serialized = JSON.stringify(isBr ? brConfig : h2hConfig);

  return (
    <div className="grid gap-3">
      {label && (
        <div className="flex items-center gap-2">
          <Label className="text-sm font-medium">{label}</Label>
          <Badge variant="secondary" className="text-[10px]">
            {gameKind === "BATTLE_ROYALE"
              ? "Battle Royale"
              : gameKind === "FREE_FOR_ALL"
                ? "Free for All"
                : "Head-to-Head"}
          </Badge>
        </div>
      )}

      {isBr ? (
        <BrEditor value={brConfig} onChange={setBrConfig} />
      ) : (
        <H2hEditor value={h2hConfig} onChange={setH2hConfig} />
      )}

      {/* Hidden field the server action reads */}
      <input type="hidden" name={name} value={serialized} />
    </div>
  );
}
