import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { layoutSchema, renderCertificate } from "./pdf";

// Call only after owner or delivery authorization. Recheck revocation for every render.
export async function certificatePdf(id: string) {
  const db = createAdminClient();
  const { data: cert } = await db.from("certificates").select("snapshot,batch_id").eq("id",id).is("revoked_at",null).single();
  if (!cert) return null;
  const { data: batch } = await db.from("certificate_batches").select("template_id").eq("id",cert.batch_id).single();
  if (!batch) return null;
  const { data: template } = await db.from("certificate_templates").select("object_path,fields").eq("id",batch.template_id).single();
  if (!template) return null;
  const { data: file } = await db.storage.from("certificate-templates").download(template.object_path);
  if (!file) return null;
  return renderCertificate(new Uint8Array(await file.arrayBuffer()),template.object_path.endsWith(".jpg"),
    layoutSchema.parse(template.fields),{ ...cert.snapshot,id });
}
