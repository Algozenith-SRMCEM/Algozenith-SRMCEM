"use client";

import { useState } from "react";
import { scan } from "./actions";

export function Scanner({ session = null }: { session?: string | null }) {
  const [message, set] = useState("");
  async function read(file: File) {
    set("Reading…");
    try {
      const { default: decode } = await import("jsqr");
      const image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const w = canvas.width = Math.round(image.width * scale);
      const h = canvas.height = Math.round(image.height * scale);
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0, w, h);
      image.close();
      const code = decode(ctx.getImageData(0, 0, w, h).data, w, h);
      if (!code) return set("No QR found. Try again in better light.");
      const status = await scan(session, code.data);
      set(({ recorded: "Checked in", duplicate: "Already recorded. Ask an organizer about corrections.", invalid: "Invalid code or wrong event.",
        closed: "Check-in window closed." } as Record<string,string>)[status] ?? "Check-in denied. Contact the organizer.");
    } catch { set("Could not check in. Check your connection and retry."); }
  }
  return (
    <div className="space-y-2">
      <label className="block font-semibold">{session ? "Scan participant QR" : "Scan the session QR to check in"}
        <input type="file" accept="image/*" capture="environment" className="block w-full py-3 text-sm"
          onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void read(file); }} />
      </label>
      <p role="status">{message}</p>
    </div>
  );
}
