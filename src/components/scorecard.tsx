import { Flame } from "lucide-react";
import { EntityAvatar } from "@/components/entity-avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface ScorecardRow {
  playerId: string;
  kills: number | null;
  deaths: number | null;
  assists: number | null;
  damage: number | null;
  score: number | null;
  player: { name: string; nickname: string | null; avatarUrl: string | null };
}

const headCls = "text-[11px] font-medium uppercase tracking-wider text-muted-foreground";

function Bar({ value, max, accent }: { value: number | null; max: number; accent?: boolean }) {
  if (value == null) return <span className="text-muted-foreground">–</span>;
  const width = max > 0 ? Math.max(6, (value / max) * 100) : 0;
  return (
    <span className="inline-flex min-w-12 flex-col items-end gap-1">
      <span className={cn("leading-none tabular-nums", accent && "font-heading font-semibold text-primary")}>
        {value}
      </span>
      <span className="relative h-1 w-12 overflow-hidden rounded-full bg-muted">
        <span
          className={cn("absolute inset-y-0 right-0 rounded-full", accent ? "bg-primary" : "bg-muted-foreground/50")}
          style={{ width: `${width}%` }}
        />
      </span>
    </span>
  );
}

export function Scorecard({ rows }: { rows: ScorecardRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">No player stats recorded.</p>;
  const sorted = [...rows].sort((a, b) => (b.kills ?? 0) - (a.kills ?? 0) || (b.score ?? 0) - (a.score ?? 0));
  const maxKills = Math.max(...rows.map((r) => r.kills ?? 0));
  const maxDamage = Math.max(...rows.map((r) => r.damage ?? 0));
  const hasKills = maxKills > 0;

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className={headCls}>Player</TableHead>
            <TableHead className={cn("text-right", headCls)}>K</TableHead>
            <TableHead className={cn("text-right", headCls)}>D</TableHead>
            <TableHead className={cn("text-right", headCls)}>A</TableHead>
            <TableHead className={cn("text-right", headCls)}>DMG</TableHead>
            <TableHead className={cn("text-right", headCls)}>Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="stagger">
          {sorted.map((r, i) => (
            <TableRow
              key={r.playerId}
              className={cn("border-l-2 border-l-transparent", i === 0 && hasKills && "border-l-chart-4 bg-chart-4/5")}
            >
              <TableCell>
                <span className="flex items-center gap-2.5">
                  <EntityAvatar src={r.player.avatarUrl} name={r.player.name} className="size-7" />
                  <span className={cn("font-medium", i === 0 && hasKills && "font-heading")}>
                    {r.player.nickname ?? r.player.name}
                  </span>
                  {i === 0 && hasKills && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-chart-4/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-chart-4">
                      <Flame className="size-3" /> Top frag
                    </span>
                  )}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <Bar value={r.kills} max={maxKills} accent />
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">{r.deaths ?? "–"}</TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">{r.assists ?? "–"}</TableCell>
              <TableCell className="text-right">
                <Bar value={r.damage} max={maxDamage} />
              </TableCell>
              <TableCell className="text-right font-heading tabular-nums">{r.score ?? "–"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
