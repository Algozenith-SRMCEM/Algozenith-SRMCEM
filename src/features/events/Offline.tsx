"use client";

import { useEffect, useState } from "react";

const key = "chapter.passes.v1";
export function OfflineSupport({ userId }: { userId?: string }) {
  useEffect(() => {
    try {
      if (!userId || localStorage.getItem(key+".owner") !== userId) localStorage.removeItem(key);
      if (userId) localStorage.setItem(key+".owner", userId);
      else localStorage.removeItem(key+".owner");
    } catch { /* Private browsing can disable storage. */ }
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, [userId]);
  return null;
}

export function SavePass({ id, title, image, until }: { id:string; title:string; image:string; until:number }) {
  const [message,set] = useState("");
  return (
    <div className="space-y-2">
      <button className="min-h-11 underline" onClick={async () => {
        try {
          if (!("serviceWorker" in navigator) || !(await caches.match("/offline.html"))) {
            set("Offline support is unavailable. Download the QR image instead.");
            return;
          }
          if (!confirm("Save this private pass on this device? Anyone with access to the device could see it offline.")) return;
          const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
          saved[id] = { title,image,until };
          localStorage.setItem(key, JSON.stringify(saved));
          set("Saved on this device. Open the installed app offline to show it.");
        } catch { set("Storage unavailable. Download the QR image instead."); }
      }}>Save for offline use</button>
      <p role="status">{message}</p>
    </div>
  );
}

export function ClearPasses({ active }: { active: string[] }) {
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
      for (const id of Object.keys(saved)) if (!active.includes(id)) delete saved[id];
      localStorage.setItem(key,JSON.stringify(saved));
    } catch { /* Do not block live passes. */ }
  },[active]);
  return <a href="/offline.html" className="underline">View or clear saved passes</a>;
}
