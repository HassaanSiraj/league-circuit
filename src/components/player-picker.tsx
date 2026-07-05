"use client";

import { useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import { EntityAvatar } from "@/components/entity-avatar";
import { Input } from "@/components/ui/input";

export interface PickerPlayer {
  id: string;
  name: string;
  nickname: string | null;
  country: string | null;
  avatarUrl: string | null;
}

// Type a name -> existing players are suggested (name, nickname, country shown
// to disambiguate duplicates). Picking one submits playerId; submitting free
// text creates a new player with that name instead.
export function PlayerPicker({
  players,
  placeholder = "Type a player name…",
}: {
  players: PickerPlayer[];
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PickerPlayer | null>(null);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const q = query.trim().toLowerCase();
  const matches = q ? players.filter((p) => `${p.name} ${p.nickname ?? ""}`.toLowerCase().includes(q)).slice(0, 8) : [];

  return (
    <div className="relative">
      <input type="hidden" name="playerId" value={selected?.id ?? ""} />
      <input type="hidden" name="newPlayerName" value={selected ? "" : query.trim()} />
      <Input
        value={selected ? (selected.nickname ? `${selected.nickname} (${selected.name})` : selected.name) : query}
        placeholder={placeholder}
        onChange={(e) => {
          setSelected(null);
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => (blurTimer.current = setTimeout(() => setOpen(false), 150))}
      />
      {open && q && !selected && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border bg-popover shadow-md">
          {matches.map((p) => (
            <button
              key={p.id}
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
              onMouseDown={() => {
                clearTimeout(blurTimer.current);
                setSelected(p);
                setOpen(false);
              }}
            >
              <EntityAvatar src={p.avatarUrl} name={p.name} className="size-6" />
              <span className="font-medium">{p.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {[p.nickname && `“${p.nickname}”`, p.country].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))}
          <div className="flex items-center gap-2 border-t px-3 py-2 text-xs text-muted-foreground">
            <UserPlus className="size-3.5" />
            {matches.length === 0
              ? `No matches — submitting creates “${query.trim()}”`
              : "…or submit to create a new player"}
          </div>
        </div>
      )}
    </div>
  );
}
