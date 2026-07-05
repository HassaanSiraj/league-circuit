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
import { useTranslation } from "@/components/language-provider";

interface PlayerData {
  id: string;
  name: string;
  nickname: string | null;
  country: string | null;
  avatarUrl: string | null;
}

export function PlayerForm({ player }: { player?: PlayerData }) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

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
              <Plus className="size-4" /> {t("players.addPlayer")}
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{player ? t("players.editPlayer") : t("players.addPlayer")}</DialogTitle>
        </DialogHeader>
        <ActionForm
          action={savePlayer}
          className="grid gap-4"
          onSuccess={() => setOpen(false)}
          resetOnSuccess={!player}
        >
          {player && <input type="hidden" name="id" value={player.id} />}
          <div className="grid gap-2">
            <Label htmlFor="p-name">{t("common.name")} *</Label>
            <Input id="p-name" name="name" defaultValue={player?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="p-nickname">{t("players.nicknameLabel")}</Label>
              <Input id="p-nickname" name="nickname" defaultValue={player?.nickname ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="p-country">{t("players.countryLabel")}</Label>
              <Input id="p-country" name="country" defaultValue={player?.country ?? ""} />
            </div>
          </div>
          <ImageUpload name="avatarUrl" label={t("players.avatarLabel")} defaultValue={player?.avatarUrl} />
          <SubmitButton>{player ? t("common.save") : t("players.addPlayer")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
