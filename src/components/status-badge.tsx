import { Badge } from "@/components/ui/badge";

const STYLES: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; pulse?: boolean }> = {
  LIVE: { variant: "destructive", pulse: true },
  COMPLETED: { variant: "secondary" },
  SCHEDULED: { variant: "outline" },
  PENDING: { variant: "outline" },
  CANCELLED: { variant: "secondary" },
  DRAFT: { variant: "outline" },
  REGISTRATION: { variant: "default" },
};

export function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? { variant: "outline" as const };
  return (
    <Badge variant={style.variant} className="gap-1.5">
      {style.pulse && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
      {status.replace(/_/g, " ").toLowerCase()}
    </Badge>
  );
}
