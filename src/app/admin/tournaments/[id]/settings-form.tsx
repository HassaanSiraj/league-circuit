"use client";

import { useState } from "react";
import { updateTournament } from "@/app/actions/tournaments";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { NativeSelect } from "@/components/native-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TournamentSettings {
  id: string;
  name: string;
  description: string | null;
  visibility: string;
  prizePool: string | null;
  rules: string | null;
  bannerUrl: string | null;
  startAt: Date | null;
  maxTeams: number | null;
  pointsConfig: unknown;
}

function toLocalInput(d: Date | null) {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SettingsForm({ tournament }: { tournament: TournamentSettings }) {
  const [visibility, setVisibility] = useState(tournament.visibility);
  return (
    <ActionForm action={updateTournament.bind(null, tournament.id)} className="grid max-w-2xl gap-4">
      <div className="grid gap-2">
        <Label htmlFor="s-name">Name</Label>
        <Input id="s-name" name="name" defaultValue={tournament.name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label>Visibility</Label>
          <NativeSelect name="visibility" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private (password)</option>
          </NativeSelect>
        </div>
        {visibility === "PRIVATE" && (
          <div className="grid gap-2">
            <Label htmlFor="s-password">Viewer password</Label>
            <Input id="s-password" name="password" type="text" placeholder="Leave blank to keep current" />
          </div>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="s-startAt">Starts</Label>
          <Input id="s-startAt" name="startAt" type="datetime-local" defaultValue={toLocalInput(tournament.startAt)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="s-maxTeams">Max teams</Label>
          <Input id="s-maxTeams" name="maxTeams" type="number" min={2} defaultValue={tournament.maxTeams ?? ""} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="s-prizePool">Prize pool</Label>
          <Input id="s-prizePool" name="prizePool" defaultValue={tournament.prizePool ?? ""} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="s-description">Description</Label>
        <Textarea id="s-description" name="description" rows={3} defaultValue={tournament.description ?? ""} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="s-rules">Rules</Label>
        <Textarea id="s-rules" name="rules" rows={5} defaultValue={tournament.rules ?? ""} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="s-pointsConfig">Points config (JSON)</Label>
        <Input
          id="s-pointsConfig"
          name="pointsConfig"
          defaultValue={tournament.pointsConfig ? JSON.stringify(tournament.pointsConfig) : ""}
        />
        <p className="text-xs text-muted-foreground">
          BR: {"{"}&quot;placementPoints&quot;:[10,6,5,4,3,2,1],&quot;killPoints&quot;:1{"}"} · League: {"{"}
          &quot;win&quot;:3,&quot;draw&quot;:1,&quot;loss&quot;:0{"}"}
        </p>
      </div>
      <ImageUpload name="bannerUrl" label="Banner" defaultValue={tournament.bannerUrl} />
      <SubmitButton className="justify-self-start">Save settings</SubmitButton>
    </ActionForm>
  );
}
