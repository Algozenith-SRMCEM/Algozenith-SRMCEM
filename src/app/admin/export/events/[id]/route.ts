import { getUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export async function GET(_: Request,{params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  if (!await getUser() || !z.uuid().safeParse(id).success) return new Response(null,{status:403});
  const db = await createClient();
  const {data,error} = await db.rpc("registration_export",{target:id});
  if (error || !data) return new Response(null,{status:403});
  const fields = ["full_name","email","institution","roll_number","year","branch","status"];
  const cell = (v:unknown) => '"'+String(v ?? "").replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv = [fields.join(","),...data.map((r:Record<string,unknown>) => fields.map(k=>cell(r[k])).join(","))].join("\r\n");
  return new Response(csv,{headers:{"Cache-Control":"private, no-store","Content-Type":"text/csv; charset=utf-8",
    "Content-Disposition":'attachment; filename="registrations.csv"'}});
}
