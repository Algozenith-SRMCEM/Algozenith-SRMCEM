import { timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { certificatePdf } from "@/features/certificates/download";
import { signEvent, signingReady } from "@/features/events/credentials";
import { siteUrl } from "@/lib/utils";

const hash = (value:string) => createHash("sha256").update(value).digest();
const ack = z.object({ job:z.uuid(),lease:z.uuid(),result:z.enum(["sent","review"]) });
export async function POST(req: Request) {
  const secret = process.env.DELIVERY_WORKER_SECRET;
  if (!secret || secret.length<32 || process.env.ENABLE_CERTIFICATE_MAIL!=="true" || !signingReady()
    || !siteUrl().startsWith("https://") || !timingSafeEqual(hash("Bearer "+secret),hash(req.headers.get("authorization") ?? "")))
    return new Response("Disabled",{status:403});
  const db = createAdminClient();
  const body = await req.json().catch(() => null);
  if (body?.action!=="claim") {
    const input = ack.safeParse(body);
    if (!input.success) return new Response("Invalid",{status:400});
    const {data} = await db.rpc("finish_delivery",input.data);
    return new Response(null,{status:data ? 204 : 409});
  }
  const {data,error} = await db.rpc("claim_delivery");
  if (error) return new Response(null,{status:503});
  if (!data?.length) return new Response(null,{status:204});
  const {job,lease,certificate,recipient} = data[0];
  const pdf = await certificatePdf(certificate).catch(() => null);
  if (!pdf || !z.email().safeParse(recipient).success) {
    await db.rpc("finish_delivery",{job,lease,result:"retry"});
    return new Response(null,{status:503});
  }
  const expires = Date.now()+7*86400000;
  const token = signEvent("download",certificate+"."+expires);
  // Fragments never enter server access logs. The landing form posts the signed value.
  const link = new URL("/certificate-download",siteUrl());
  link.hash = certificate+"."+expires+"."+token;
  return Response.json({ job,lease,recipient,link:link.href,pdf:Buffer.from(pdf).toString("base64") },
    {headers:{"Cache-Control":"private, no-store"}});
}
