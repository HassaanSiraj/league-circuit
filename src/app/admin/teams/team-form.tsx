"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { saveTeam } from "@/app/actions/teams";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/components/language-provider";

interface TeamData {
  id: string;
  name: string;
  tag: string | null;
  country: string | null;
  logoUrl: string | null;
}

export function TeamForm({ team }: { team?: TeamData }) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          team ? (
            <Button variant="ghost" size="icon-sm">
              <Pencil className="size-4" />
            </Button>
          ) : (
            <Button>
              <Plus className="size-4" /> {t("teams.addTeam")}
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{team ? t("teams.editTeam") : t("teams.addTeam")}</DialogTitle>
        </DialogHeader>
        <ActionForm action={saveTeam} className="grid gap-4" onSuccess={() => setOpen(false)} resetOnSuccess={!team}>
          {team && <input type="hidden" name="id" value={team.id} />}
          <div className="grid gap-2">
            <Label htmlFor="t-name">{t("common.name")} *</Label>
            <Input id="t-name" name="name" defaultValue={team?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="t-tag">{t("teams.tagLabel")}</Label>
              <Input id="t-tag" name="tag" placeholder="NAVI" maxLength={6} defaultValue={team?.tag ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="t-country">{t("teams.countryLabel")}</Label>
              <Input id="t-country" name="country" defaultValue={team?.country ?? ""} />
            </div>
          </div>
          <ImageUpload name="logoUrl" label={t("teams.logoLabel")} defaultValue={team?.logoUrl} />
          <SubmitButton>{team ? t("common.save") : t("teams.addTeam")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
