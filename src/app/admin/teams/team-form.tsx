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

interface TeamData {
  id: string;
  name: string;
  tag: string | null;
  country: string | null;
  logoUrl: string | null;
}

export function TeamForm({ team }: { team?: TeamData }) {
  const [open, setOpen] = useState(false);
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
              <Plus className="size-4" /> Add team
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{team ? "Edit team" : "Add team"}</DialogTitle>
        </DialogHeader>
        <ActionForm action={saveTeam} className="grid gap-4" onSuccess={() => setOpen(false)} resetOnSuccess={!team}>
          {team && <input type="hidden" name="id" value={team.id} />}
          <div className="grid gap-2">
            <Label htmlFor="t-name">Name *</Label>
            <Input id="t-name" name="name" defaultValue={team?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="t-tag">Tag</Label>
              <Input id="t-tag" name="tag" placeholder="NAVI" maxLength={6} defaultValue={team?.tag ?? ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="t-country">Country</Label>
              <Input id="t-country" name="country" defaultValue={team?.country ?? ""} />
            </div>
          </div>
          <ImageUpload name="logoUrl" label="Logo" defaultValue={team?.logoUrl} />
          <SubmitButton>{team ? "Save" : "Add team"}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
