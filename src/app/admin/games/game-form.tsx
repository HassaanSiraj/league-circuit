"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { saveGame } from "@/app/actions/games";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { PointsConfigEditor } from "@/components/points-config-editor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { useTranslation } from "@/components/language-provider";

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
  const [kind, setKind] = useState<string>(game?.kind ?? "HEAD_TO_HEAD");
  const { t } = useTranslation();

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
              <Plus className="size-4" /> {t("games.addGame")}
            </Button>
          )
        }
      />
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{game ? t("games.editGame") : t("games.addGame")}</DialogTitle>
        </DialogHeader>
        <ActionForm action={saveGame} className="grid gap-4" onSuccess={() => setOpen(false)}>
          {game && <input type="hidden" name="id" value={game.id} />}
          <div className="grid gap-2">
            <Label htmlFor="name">{t("common.name")} *</Label>
            <Input id="name" name="name" defaultValue={game?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{t("games.kindLabel")}</Label>
              <NativeSelect name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="HEAD_TO_HEAD">{t("games.h2hHint")}</option>
                <option value="BATTLE_ROYALE">{t("games.brHint")}</option>
                <option value="FREE_FOR_ALL">{t("games.kindFreeForAll")}</option>
              </NativeSelect>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="teamSize">{t("games.teamSizeLabel")}</Label>
              <Input id="teamSize" name="teamSize" type="number" min={1} defaultValue={game?.teamSize ?? ""} />
            </div>
          </div>
          <ImageUpload name="iconUrl" label={t("games.iconLabel")} defaultValue={game?.iconUrl} />
          <div className="rounded-lg border bg-muted/10 p-4">
            <PointsConfigEditor
              name="defaultPointsConfig"
              gameKind={kind as "BATTLE_ROYALE" | "HEAD_TO_HEAD" | "FREE_FOR_ALL"}
              defaultValue={game?.defaultPointsConfig}
              label={t("games.pointsConfigLabel")}
            />
          </div>
          <SubmitButton>{game ? t("common.save") : t("games.addGame")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
