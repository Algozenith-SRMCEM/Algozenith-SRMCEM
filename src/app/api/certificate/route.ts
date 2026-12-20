import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { certificatePdf } from "@/features/certificates/download";
import { signEvent, signingReady } from "@/features/events/credentials";

export async function POST(req: Request) {
  const [id,expires,token] = (await req.text()).split(".");
  const missing = () => new Response("Unavailable",{status:404});
  if (!signingReady() || !z.uuid().safeParse(id).success || !/^\d{13}$/.test(expires)
    || Number(expires)<=Date.now() || !/^[a-f0-9]{64}$/.test(token)
    || !timingSafeEqual(Buffer.from(token),Buffer.from(signEvent("download",id+"."+expires)))) return missing();
  const pdf = await certificatePdf(id).catch(() => null);
  if (!pdf) return missing();
  return new Response(new Uint8Array(pdf),{headers:{"Content-Type":"application/pdf","Cache-Control":"private, no-store"}});
}
