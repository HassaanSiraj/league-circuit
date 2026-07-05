"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// runs a bound server action from a button, with optional confirm()
export function ConfirmButton({
  action,
  confirmText,
  children,
  ...props
}: {
  action: () => Promise<{ error: string } | { ok: true } | null | void>;
  confirmText?: string;
} & React.ComponentProps<typeof Button>) {
  const [pending, start] = useTransition();
  return (
    <Button
      {...props}
      disabled={pending || props.disabled}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          const result = await action();
          if (result && "error" in result) toast.error(result.error);
        });
      }}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : children}
    </Button>
  );
}
