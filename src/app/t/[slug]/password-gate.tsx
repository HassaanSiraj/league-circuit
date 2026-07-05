"use client";

import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { unlockTournament } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PasswordGate({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <Lock className="mx-auto size-8 text-primary" />
          <CardTitle>{name}</CardTitle>
          <CardDescription>This tournament is private — enter the viewer password.</CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm
            action={unlockTournament.bind(null, slug)}
            className="grid gap-4"
            successMessage="Unlocked"
            onSuccess={() => router.refresh()}
          >
            <div className="grid gap-2">
              <Label htmlFor="tp">Password</Label>
              <Input id="tp" name="password" type="password" required autoFocus />
            </div>
            <SubmitButton>Watch tournament</SubmitButton>
          </ActionForm>
        </CardContent>
      </Card>
    </main>
  );
}
