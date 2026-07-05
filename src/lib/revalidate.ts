import { revalidatePath } from "next/cache";
import { broadcast } from "@/lib/realtime";

// every tournament mutation funnels through here: revalidate pages + push the
// live event to spectators in one place, so nothing changes silently
export function revalidateTournament(
  tournamentId: string,
  slug: string,
  event: Record<string, unknown> = { type: "update" },
) {
  revalidatePath(`/admin/tournaments/${tournamentId}`, "layout");
  revalidatePath(`/t/${slug}`, "layout");
  broadcast(slug, event);
}
