import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { checked } from "@/features/dashboard/records";
import { Panel } from "@/features/dashboard/Panel";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Notifications" };

async function markRead(id: string) {
  "use server";
  const user = await requireUser();
  const db = await createClient();
  checked(await db.from("notifications").update({ read: true })
    .eq("user_id", user.id).eq("id", id).select("id").single());
  revalidatePath("/dashboard/notifications");
}

export default async function Notifications() {
  const user = await requireUser();
  const db = await createClient();
  const records = checked(await db.from("notifications").select("id,title,read,created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }));
  return (
    <>
      <h1 className="text-3xl font-bold">Notifications</h1>
      <Panel title="Your updates" empty="You have no notifications yet.">
        {records.map(record => (
          <li key={record.id}>
            <p className={record.read ? "text-mute" : "font-bold"}>{record.title}</p>
            <p className="text-sm">{formatDate(record.created_at, true)} IST</p>
            {!record.read && <form action={markRead.bind(null, record.id)}>
              <button className="min-h-11 underline">Mark as read</button>
            </form>}
          </li>
        ))}
      </Panel>
    </>
  );
}
