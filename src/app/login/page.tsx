import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LogoMark } from "@/components/logo";
import { login } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <LogoMark className="mx-auto size-12" />
          <CardTitle>LeagueCircuit Admin</CardTitle>
          <CardDescription>Sign in to manage tournaments</CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm action={login} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required autoComplete="current-password" />
            </div>
            <SubmitButton>Sign in</SubmitButton>
          </ActionForm>
        </CardContent>
      </Card>
    </main>
  );
}
