import { z } from "zod";
import { getUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { certificatePdf } from "@/features/certificates/download";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Sign in required",{status:401});
  const { id } = await params;
  const unavailable = () => new Response("Unavailable",{status:404});
  if (!z.uuid().safeParse(id).success) return unavailable();
  const db = await createClient();
  const { data } = await db.from("certificates").select("id,event_registrations!inner(user_id)")
    .eq("id",id).eq("event_registrations.user_id",user.id).is("revoked_at",null).single();
  if (!data) return unavailable();
  const pdf = await certificatePdf(data.id).catch(() => null);
  if (!pdf) return new Response("Unable to generate PDF. Contact the chapter.",{status:503});
  return new Response(new Uint8Array(pdf),{headers:{
    "Content-Type":"application/pdf","Cache-Control":"private, no-store",
    "Content-Disposition":`attachment; filename="certificate-${id}.pdf"`,
  }});
}
