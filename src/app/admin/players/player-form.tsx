"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { savePlayer } from "@/app/actions/players";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PlayerData {
  id: string;
  name: string;
  nickname: string | null;
  country: string | null;
  avatarUrl: string | null;
}

export function PlayerForm({ player }: { player?: PlayerData }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          player ? (
            <Button variant="ghost" size="icon-sm">
              <Pencil className="size-4" />
            </Button>
          ) : (
            <Button>
              <Plus className="size-4" /> Add player
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{player ? "Edit player" : "Add player"}</DialogTitle>
        </DialogHeader>
        <ActionForm
          action={savePlayer}
          className="grid gap-4"
          onSuccess={() => setOpen(false)}
          resetOnSuccess={!player}
        >
          {player && <input type="hidden" name="id" value={player.id} />}
          <div className="grid gap-2">
            <Label htmlFor="p-name">Name *</Label>
            <Input id="p-name" name="name" defaultValue={player?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="p-nickname">Nickname / IGN</Label>
              <Input id="p-nickname" name="nickname" defaultValue={player?.nickname ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="p-country">Country</Label>
              <Input id="p-country" name="country" defaultValue={player?.country ?? ""} />
            </div>
          </div>
          <ImageUpload name="avatarUrl" label="Avatar" defaultValue={player?.avatarUrl} />
          <SubmitButton>{player ? "Save" : "Add player"}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
