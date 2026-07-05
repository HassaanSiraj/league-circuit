"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          toast.success("Link copied - share it with your spectators");
          setTimeout(() => setCopied(false), 2000);
        } catch {
          toast.error("Couldn't copy the link");
        }
      }}
    >
      {copied ? <Check className="size-3.5 text-chart-3" /> : <Share2 className="size-3.5" />}
      Share
    </Button>
  );
}
