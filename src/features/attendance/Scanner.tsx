"use client";

import { useEffect, useRef, useState } from "react";
import { scan } from "./actions";

type Props = { session?: string | null; opens?: string; closes?: string };
const messages: Record<string,string> = {
  recorded: "Checked in",
  duplicate: "Already recorded. No additional check-in was made.",
  invalid: "Invalid QR or wrong event.",
  closed: "Check-in window closed.",
};

async function decodeImage(source: CanvasImageSource, width: number, height: number, size: number) {
  const { default: decode } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, size / Math.max(width, height));
  const w = canvas.width = Math.round(width * scale);
  const h = canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(source, 0, 0, w, h);
  return decode(ctx.getImageData(0, 0, w, h).data, w, h)?.data;
}

export function Scanner({ session = null, opens, closes }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const blocked = now && opens && closes ?
    now < Date.parse(opens) ? "Check-in has not opened yet." :
    now >= Date.parse(closes) ? "Check-in has closed." : "" : "";

  useEffect(() => {
    if (!opens || !closes) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [opens, closes]);

  useEffect(() => {
    if (!live || blocked) return;
    const player = video.current!;
    let stream: MediaStream | undefined;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let last: string | undefined;
    let lastSeen = 0;
    function stop() {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      player.srcObject = null;
    }
    function hide() {
      if (document.hidden) { stop(); setLive(false); }
    }
    async function frame() {
      if (stopped) return;
      try {
        if (player.readyState >= 2 && player.videoWidth) {
          const code = await decodeImage(player, player.videoWidth, player.videoHeight, 900);
          if (stopped) return;
          if (code) {
            const repeat = code === last && Date.now() - lastSeen < 1500;
            lastSeen = Date.now();
            if (!repeat) {
              last = code;
              setMessage("Checking…");
              const result = await scan(session, code);
              if (stopped) return;
              lastSeen = Date.now();
              setMessage(messages[result] ?? "Check-in denied. Check your access.");
              if (!session || result === "closed") { setLive(false); return; }
            }
          }
        }
      } catch {
        if (stopped) return;
        setMessage("Scan interrupted. Check your connection and retry.");
        setLive(false);
        return;
      }
      timer = setTimeout(frame, 250);
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (stopped) return stop();
        player.srcObject = stream;
        await player.play();
        if (!stopped) { setMessage("Hold the QR steady inside the camera view."); void frame(); }
      } catch {
        if (stopped) return;
        setMessage("Camera unavailable. Allow camera access on HTTPS or localhost, or upload an image.");
        setLive(false);
      }
    }
    document.addEventListener("visibilitychange", hide);
    void start();
    return () => { document.removeEventListener("visibilitychange", hide); stop(); };
  }, [live, session, blocked]);

  async function read(file: File) {
    setProcessing(true);
    setMessage("Reading…");
    try {
      const image = await createImageBitmap(file);
      let code;
      try { code = await decodeImage(image, image.width, image.height, 1600); }
      finally { image.close(); }
      if (!code) return setMessage("No QR found. Try a clearer image.");
      const status = await scan(session, code);
      setMessage(messages[status] ?? "Check-in denied. Check your access.");
    } catch { setMessage("Could not check in. Check the image and connection, then retry."); }
    finally { setProcessing(false); }
  }

  return <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
    <h3 className="font-bold">{session ? "Scan participant QR" : "Scan the session QR to check in"}</h3>
    {blocked ? <p>{blocked}</p> : <>
      {live && <video ref={video} playsInline muted className="max-h-80 w-full rounded-lg bg-black" />}
      <button type="button" disabled={processing} className="rounded-lg bg-navy px-4 py-2 text-white"
        onClick={() => { setMessage(""); setLive(!live); }}>{live ? "Stop camera" : "Start camera"}</button>
      <p role="status" className="font-bold">{message}</p>
      {!live && <label className="block">Upload QR image
        <input type="file" accept="image/*" disabled={processing} className="block w-full py-2 text-sm"
          onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void read(file); }} />
      </label>}
    </>}
  </div>;
}
