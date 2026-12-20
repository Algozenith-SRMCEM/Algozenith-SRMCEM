import "server-only";
import { createHash, createHmac } from "node:crypto";
import QRCode from "qrcode";

export function signingReady() {
  return (process.env.EVENT_PASS_SECRET?.length ?? 0) >= 32;
}

export function signEvent(purpose: "registration" | "entry" | "cancel" | "session" | "download", value: string) {
  if (!signingReady()) throw new Error("Pass signing unavailable");
  return createHmac("sha256", process.env.EVENT_PASS_SECRET!).update(purpose + ":" + value).digest("hex");
}

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function registrationId(event: string, owner: string, nonce: string) {
  const hex = signEvent("registration", JSON.stringify([event, owner, nonce]));
  return [hex.slice(0,8),hex.slice(8,12),"4"+hex.slice(13,16),"8"+hex.slice(17,20),hex.slice(20,32)].join("-");
}

export function qrImage(token: string) {
  return QRCode.toDataURL(token, { width: 448, margin: 4, errorCorrectionLevel: "M" });
}
