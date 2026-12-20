import { createClient } from "@/lib/supabase/server";
import { addQuestion, review, saveMeeting } from "./review";
import { ConfirmButton } from "./ConfirmButton";

export async function EventReview({ id, revision, status, submitted, cancelled }: {
  id: string; revision: number; status: string; submitted: boolean; cancelled: boolean;
}) {
  const db = await createClient();
  const { data: meeting } = await db.from("event_meetings").select("meeting_url").eq("event_id",id).maybeSingle();
  const { data: lead } = await db.from("role_assignments").select("role").eq("role", "chapter_lead")
    .eq("user_id", (await db.auth.getUser()).data.user!.id).is("revoked_at", null).maybeSingle();
  const { data: questions } = await db.from("registration_questions").select("id,prompt,required").eq("event_id", id);
  const actions = status === "draft" ? submitted ? lead ? ["approve", "return"] : [] : ["submit"]
    : status === "published" && lead ? ["cancel", "archive"] : [];
  return (
    <section className="max-w-3xl space-y-4 border border-ink bg-white p-5">
      <h2 className="text-xl font-bold">Revision {revision} · {cancelled ? "Cancelled" : submitted ? "Awaiting Chapter Lead" : status}</h2>
      <p>Save changes before submitting. Schedule or eligibility changes require fresh approval.</p>
      {!cancelled && <form action={saveMeeting.bind(null,id)} className="space-y-2">
        <label>Private online meeting for registered accounts<input type="url" className="input" name="meeting" defaultValue={meeting?.meeting_url ?? ""} placeholder="Leave blank to remove" /></label>
        <button className="underline">Save meeting link</button>
      </form>}
      {questions?.map(q => <p key={q.id}>{q.prompt}{q.required && " *"}</p>)}
      {status === "draft" && !submitted && <details>
        <summary>Add a registration question</summary>
        <form action={addQuestion.bind(null,id)} className="space-y-3">
          <label>Question<input name="prompt" required maxLength={200} className="input" /></label>
          <label>Choices, one per line. Leave empty for text.<textarea name="options" className="input" /></label>
          <label><input type="checkbox" name="required" /> Required</label>
          <button className="block underline">Add question</button>
        </form>
      </details>}
      {!cancelled && <div className="flex flex-wrap gap-3">{actions.map(action => (
        <form key={action} action={review.bind(null,id,revision,action)}>
          <ConfirmButton className="border border-ink bg-brand px-4 py-2 capitalize"
            message={action === "cancel" ? "Cancel this event and invalidate all passes permanently?" : action + " this revision?"}>
            {action === "submit" ? "Submit for approval" : action === "approve" ? "Approve and publish" : action + " event"}
          </ConfirmButton>
        </form>
      ))}</div>}
    </section>
  );
}
