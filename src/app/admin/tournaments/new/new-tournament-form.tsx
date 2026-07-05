"use client";

import { useState } from "react";
import { createTournament } from "@/app/actions/tournaments";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUpload } from "@/components/image-upload";
import { NativeSelect } from "@/components/native-select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface GameOption {
  id: string;
  name: string;
  kind: string;
}

const FORMATS = [
  { value: "SINGLE_ELIMINATION", label: "Single elimination", hint: "Classic knockout bracket" },
  { value: "DOUBLE_ELIMINATION", label: "Double elimination", hint: "Upper + lower bracket" },
  { value: "ROUND_ROBIN", label: "Round robin", hint: "Everyone plays everyone" },
  { value: "SWISS", label: "Swiss", hint: "Paired by standings each round" },
  { value: "GROUPS_KNOCKOUT", label: "Groups + knockout", hint: "Group stage, then playoffs" },
  { value: "POINTS_RACE", label: "Points race (BR)", hint: "Series of lobbies, points leaderboard" },
];

export function NewTournamentForm({ games }: { games: GameOption[] }) {
  const [gameId, setGameId] = useState(games[0]?.id ?? "");
  const [visibility, setVisibility] = useState("PUBLIC");
  const game = games.find((g) => g.id === gameId);
  const isBr = game?.kind === "BATTLE_ROYALE";

  return (
    <ActionForm action={createTournament} className="grid max-w-2xl gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
          <CardDescription>Only name and game are required — everything else can wait.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Tournament name *</Label>
            <Input id="name" name="name" placeholder="Summer Showdown 2026" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Game *</Label>
              <NativeSelect name="gameId" value={gameId} onChange={(e) => setGameId(e.target.value)}>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-2">
              <Label>Format *</Label>
              <NativeSelect
                name="format"
                defaultValue={isBr ? "POINTS_RACE" : "SINGLE_ELIMINATION"}
                key={isBr ? "br" : "h2h"}
              >
                {FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label} — {f.hint}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Access</CardTitle>
          <CardDescription>Public tournaments can be watched by anyone with the link.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Visibility</Label>
              <NativeSelect name="visibility" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option value="PUBLIC">Public — anyone with the link</option>
                <option value="PRIVATE">Private — viewers need a password</option>
              </NativeSelect>
            </div>
            {visibility === "PRIVATE" && (
              <div className="grid gap-2">
                <Label htmlFor="password">Viewer password *</Label>
                <Input id="password" name="password" type="text" required />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details (optional)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="startAt">Starts</Label>
              <Input id="startAt" name="startAt" type="datetime-local" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="maxTeams">Max teams</Label>
              <Input id="maxTeams" name="maxTeams" type="number" min={2} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prizePool">Prize pool</Label>
              <Input id="prizePool" name="prizePool" placeholder="$1,000" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>
          <ImageUpload name="bannerUrl" label="Banner" />
        </CardContent>
      </Card>

      <SubmitButton size="lg">Create tournament</SubmitButton>
    </ActionForm>
  );
}
