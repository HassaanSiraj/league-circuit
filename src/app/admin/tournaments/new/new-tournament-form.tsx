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
import { useTranslation } from "@/components/language-provider";

interface GameOption {
  id: string;
  name: string;
  kind: string;
}

export function NewTournamentForm({ games }: { games: GameOption[] }) {
  const [gameId, setGameId] = useState(games[0]?.id ?? "");
  const game = games.find((g) => g.id === gameId);
  const isBr = game?.kind === "BATTLE_ROYALE";
  const { t } = useTranslation();

  const FORMATS = [
    { value: "SINGLE_ELIMINATION", label: t("landing.fmt1Name"), hint: t("landing.fmt1Hint") },
    { value: "DOUBLE_ELIMINATION", label: t("landing.fmt2Name"), hint: t("landing.fmt2Hint") },
    { value: "ROUND_ROBIN", label: t("landing.fmt3Name"), hint: t("landing.fmt3Hint") },
    { value: "SWISS", label: t("landing.fmt4Name"), hint: t("landing.fmt4Hint") },
    { value: "GROUPS_KNOCKOUT", label: t("landing.fmt5Name"), hint: t("landing.fmt5Hint") },
    { value: "POINTS_RACE", label: t("landing.fmt6Name"), hint: t("landing.fmt6Hint") },
  ];

  return (
    <ActionForm action={createTournament} className="grid max-w-2xl gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("tournaments.basics")}</CardTitle>
          <CardDescription>{t("tournaments.basicsDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">{t("tournaments.nameLabel")}</Label>
            <Input id="name" name="name" placeholder="Summer Showdown 2026" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{t("tournaments.gameLabel")}</Label>
              <NativeSelect name="gameId" value={gameId} onChange={(e) => setGameId(e.target.value)}>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-2">
              <Label>{t("tournaments.formatLabel")}</Label>
              <NativeSelect
                name="format"
                defaultValue={isBr ? "POINTS_RACE" : "SINGLE_ELIMINATION"}
                key={isBr ? "br" : "h2h"}
              >
                {FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label} - {f.hint}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("tournaments.details")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="startAt">{t("tournaments.startsLabel")}</Label>
              <Input id="startAt" name="startAt" type="datetime-local" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="maxTeams">{t("tournaments.maxTeamsLabel")}</Label>
              <Input id="maxTeams" name="maxTeams" type="number" min={2} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prizePool">{t("tournaments.prizePoolLabel")}</Label>
              <Input id="prizePool" name="prizePool" placeholder="$1,000" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">{t("tournaments.descriptionLabel")}</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>
          <ImageUpload name="bannerUrl" label={t("tournaments.bannerLabel")} />
        </CardContent>
      </Card>

      <SubmitButton size="lg">{t("tournaments.createButton")}</SubmitButton>
    </ActionForm>
  );
}
