import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { moduleMap } from "@/features/admin/modules";
import { RecordForm } from "@/features/admin/RecordForm";

export default async function NewRecord({ params, searchParams }: { params: Promise<{ module: string }>; searchParams: Promise<{ error?: string }> }) {
  const { module: key } = await params;
  const m = moduleMap[key];
  if (!m || m.noCreate) notFound();
  await requireAdmin({ write: true, module: key });
  const { error } = await searchParams;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Add to {m.label.toLowerCase()}</h1>
      {error && <p role="alert" className="max-w-3xl rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <RecordForm m={m} />
    </div>
  );
}
