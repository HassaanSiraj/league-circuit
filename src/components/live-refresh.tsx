"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

function b64(s: string) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}

// Subscribes to the tournament's socket room. Events arrive AES-GCM encrypted
// ({iv, ct}); we decrypt with the per-tournament key the server rendered into
// this page (which is behind the access gate for private tournaments). A
// message that fails to decrypt was tampered with or not ours — ignored.
export function LiveRefresh({ slug, cipherKey }: { slug: string; cipherKey: string }) {
  const router = useRouter();

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SOCKET_URL;
    if (!base || !cipherKey) return;

    let ws: WebSocket | undefined;
    let alive = true;
    let retry = 0;
    const keyPromise = crypto.subtle.importKey("raw", b64(cipherKey), "AES-GCM", false, ["decrypt"]);

    const connect = () => {
      ws = new WebSocket(`${base}/ws?tournament=${encodeURIComponent(slug)}`);
      ws.onopen = () => (retry = 0);
      ws.onmessage = async (msg) => {
        try {
          const { iv, ct } = JSON.parse(msg.data as string);
          const key = await keyPromise;
          const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(ct));
          JSON.parse(new TextDecoder().decode(plain)); // valid, authenticated event
          router.refresh();
        } catch {
          // undecryptable/tampered payload — never touch the UI
        }
      };
      ws.onclose = () => {
        if (alive && retry < 8) setTimeout(connect, Math.min(30_000, 1000 * 2 ** retry++));
      };
    };
    connect();
    return () => {
      alive = false;
      ws?.close();
    };
  }, [slug, cipherKey, router]);

  return null;
}
