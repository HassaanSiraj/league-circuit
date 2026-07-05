"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { saveGame } from "@/app/actions/games";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";

interface GameData {
  id: string;
  name: string;
  kind: string;
  teamSize: number | null;
  iconUrl: string | null;
  defaultPointsConfig: unknown;
}

export function GameForm({ game }: { game?: GameData }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          game ? (
            <Button variant="ghost" size="icon-sm">
              <Pencil className="size-4" />
            </Button>
          ) : (
            <Button>
              <Plus className="size-4" /> Add game
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{game ? "Edit game" : "Add game"}</DialogTitle>
        </DialogHeader>
        <ActionForm action={saveGame} className="grid gap-4" onSuccess={() => setOpen(false)}>
          {game && <input type="hidden" name="id" value={game.id} />}
          <div className="grid gap-2">
            <Label htmlFor="name">Name *</Label>
            <Input id="name" name="name" defaultValue={game?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Match type</Label>
              <NativeSelect name="kind" defaultValue={game?.kind ?? "HEAD_TO_HEAD"}>
                <option value="HEAD_TO_HEAD">Head to head (CS, Dota…)</option>
                <option value="BATTLE_ROYALE">Battle royale (PUBG…)</option>
                <option value="FREE_FOR_ALL">Free for all</option>
              </NativeSelect>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="teamSize">Players per team</Label>
              <Input id="teamSize" name="teamSize" type="number" min={1} defaultValue={game?.teamSize ?? ""} />
            </div>
          </div>
          <ImageUpload name="iconUrl" label="Icon" defaultValue={game?.iconUrl} />
          <div className="grid gap-2">
            <Label htmlFor="defaultPointsConfig">Points config (JSON, optional)</Label>
            <Input
              id="defaultPointsConfig"
              name="defaultPointsConfig"
              placeholder='{"placementPoints":[10,6,5,4,3,2,1],"killPoints":1}'
              defaultValue={game?.defaultPointsConfig ? JSON.stringify(game.defaultPointsConfig) : ""}
            />
          </div>
          <SubmitButton>{game ? "Save" : "Add game"}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
