"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { layoutSchema, renderCertificate } from "./pdf";

const path = "/admin/certificates";
function fail(): never { redirect(path+"?error=1"); }

export async function uploadTemplate(form: FormData) {
  const { role } = await requireAdmin({write:true});
  const db = await createClient();
  const target = String(form.get("event"));
  if (role !== "SUPER_ADMIN" && (await db.rpc("event_access",{ target, capability:"certificates" })).data !== true) fail();
  const { data: event } = await db.from("events").select("id,title").eq("id",target).single();
  const file = form.get("file");
  const kind = String(form.get("category")).trim();
  const layout = layoutSchema.safeParse({ y:Number(form.get("y")),size:Number(form.get("size")),color:form.get("color"),details:form.has("details") });
  if (!event || !(file instanceof File) || !["image/jpeg","application/pdf"].includes(file.type)
    || file.size > 10485760 || !layout.success || !kind || kind.length>60) fail();
  const jpg = file.type === "image/jpeg";
  try {
    await renderCertificate(new Uint8Array(await file.arrayBuffer()),jpg,layout.data,
      { name:"Sample participant",event:event.title,category:kind,date:"01 Jan 2026",id:"PREVIEW" });
  } catch { fail(); }
  const storage = createAdminClient().storage.from("certificate-templates");
  const key = event.id+"/"+randomUUID()+(jpg?".jpg":".pdf");
  if ((await storage.upload(key,file,{contentType:file.type})).error) fail();
  const { data, error } = await db.rpc("save_template",{target,kind,path:key,layout:layout.data});
  if (error) { await storage.remove([key]); fail(); }
  redirect(path+"?template="+data);
}

export async function issue(form: FormData) {
  await requireAdmin({write:true});
  const db = await createClient();
  const { data, error } = await db.rpc("issue_batch", {
    template:form.get("template"), minimum:Number(form.get("minimum")),approved:form.getAll("approved"),
  });
  if (error) fail();
  revalidatePath("/dashboard/certificates");
  redirect(path+"?issued="+data);
}

export async function revoke(form: FormData) {
  await requireAdmin({superOnly:true});
  const db = await createClient();
  const { error } = await db.rpc("revoke_certificate",{target:form.get("certificate"),reason:form.get("reason")});
  if (error) fail();
  revalidatePath("/dashboard/certificates");
  redirect(path+"?revoked=1");
}
