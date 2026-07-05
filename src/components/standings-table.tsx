import { EntityAvatar } from "@/components/entity-avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StandingRow } from "@/lib/standings";
import { cn } from "@/lib/utils";

export type StandingWithTeam = StandingRow & { team: { name: string; tag: string | null; logoUrl: string | null } };

// medal chips for the podium, plain numbers below
function Rank({ index }: { index: number }) {
  const medal = [
    "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40",
    "bg-zinc-400/15 text-zinc-300 ring-1 ring-zinc-400/40",
    "bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/40",
  ][index];
  if (!medal) return <span className="pl-1.5 text-sm tabular-nums text-muted-foreground">{index + 1}</span>;
  return (
    <span className={cn("grid size-6 place-items-center rounded-md font-heading text-xs font-bold", medal)}>
      {index + 1}
    </span>
  );
}

// number over a thin magnitude bar - digits stay crisp, the bar reads the gap
function StatBar({ value, max, accent }: { value: number; max: number; accent?: boolean }) {
  const width = max > 0 ? Math.max(6, (value / max) * 100) : 0;
  return (
    <span className="inline-flex min-w-12 flex-col items-end gap-1">
      <span
        className={cn("leading-none tabular-nums", accent && "font-heading text-[15px] font-semibold text-primary")}
      >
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

const headCls = "text-[11px] font-medium uppercase tracking-wider text-muted-foreground";

export function StandingsTable({
  rows,
  mode,
  highlight = 0,
}: {
  rows: StandingWithTeam[];
  mode: "h2h" | "br";
  highlight?: number;
}) {
  const maxPoints = Math.max(...rows.map((r) => r.points), 0);
  const maxKills = Math.max(...rows.map((r) => r.kills), 0);
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className={cn("w-12", headCls)}>#</TableHead>
            <TableHead className={headCls}>Team</TableHead>
            <TableHead className={cn("text-right", headCls)}>P</TableHead>
            {mode === "h2h" ? (
              <>
                <TableHead className={cn("text-right", headCls)}>W</TableHead>
                <TableHead className={cn("text-right", headCls)}>D</TableHead>
                <TableHead className={cn("text-right", headCls)}>L</TableHead>
                <TableHead className={cn("text-right", headCls)}>+/-</TableHead>
              </>
            ) : (
              <>
                <TableHead className={cn("text-right", headCls)}>Wins</TableHead>
                <TableHead className={cn("text-right", headCls)}>Kills</TableHead>
                <TableHead className={cn("text-right", headCls)}>Avg place</TableHead>
              </>
            )}
            <TableHead className={cn("text-right", headCls)}>Pts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="stagger">
          {rows.map((r, i) => (
            <TableRow
              key={r.teamId}
              className={cn(
                "border-l-2 border-l-transparent transition-colors",
                i === 0 && "border-l-primary bg-primary/5 hover:bg-primary/10",
                i !== 0 && highlight > 0 && i < highlight && "border-l-chart-3/60 bg-chart-3/5",
              )}
            >
              <TableCell>
                <Rank index={i} />
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-2.5">
                  <EntityAvatar src={r.team.logoUrl} name={r.team.name} className="size-7" />
                  <span className={cn("font-medium", i === 0 && "font-heading")}>{r.team.name}</span>
                  {r.team.tag && (
                    <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-muted-foreground">
                      {r.team.tag}
                    </span>
                  )}
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">{r.played}</TableCell>
              {mode === "h2h" ? (
                <>
                  <TableCell className="text-right tabular-nums text-chart-3">{r.wins}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{r.draws}</TableCell>
                  <TableCell className="text-right tabular-nums text-destructive/80">{r.losses}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.scoreFor - r.scoreAgainst > 0 ? "+" : ""}
                    {r.scoreFor - r.scoreAgainst}
                  </TableCell>
                </>
              ) : (
                <>
                  <TableCell className="text-right tabular-nums">{r.wins}</TableCell>
                  <TableCell className="text-right">
                    <StatBar value={r.kills} max={maxKills} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {r.placements.length
                      ? (r.placements.reduce((a, b) => a + b, 0) / r.placements.length).toFixed(1)
                      : "–"}
                  </TableCell>
                </>
              )}
              <TableCell className="text-right">
                <StatBar value={r.points} max={maxPoints} accent />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
