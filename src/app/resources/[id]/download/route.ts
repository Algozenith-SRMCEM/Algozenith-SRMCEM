import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const supabase = await createClient();
  // RLS only returns published resources to the public.
  const { data } = await supabase.from("resources").select("id,external_url,file_path,status").eq("id", id).eq("status", "published").maybeSingle();
  if (!data) return new NextResponse("Not found", { status: 404 });

  if (data.external_url && !data.file_path) return NextResponse.redirect(data.external_url);
  if (data.file_path && isAdminClientConfigured()) {
    const { data: signed } = await createAdminClient().storage.from("resource-files").createSignedUrl(data.file_path, 60);
    if (signed?.signedUrl) return NextResponse.redirect(signed.signedUrl);
  }
  return new NextResponse("This resource is unavailable right now.", { status: 503 });
}
