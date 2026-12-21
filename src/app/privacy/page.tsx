import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui/Section";
import { fetchRows } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AlgoZenith SRMCEM Chapter collects, uses, protects, and deletes participant and student data.",
};

const UPDATED_ON = "21 December 2026";

export default async function PrivacyPage() {
  const { rows } = await fetchRows<{ key: string; value: string }>("site_settings", {
    select: "key,value",
    eq: { key: "contact_email" },
  });
  const contactEmail = rows[0]?.value?.trim();

  return (
    <>
      <PageHeader
        title="Privacy Policy"
        text={`Last updated: ${UPDATED_ON}. How the AlgoZenith SRMCEM Chapter collects, uses, stores, and protects your information.`}
      />
      <Section tone="white">
        <article className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-ink/85 sm:text-base">
          <div className="rounded-none border border-ink bg-surface p-4 text-sm text-ink shadow-brutal-sm">
            <strong>Review notice:</strong> This draft reflects how the platform operates and should be reviewed and approved by the chapter leadership and college authorities before public launch.
          </div>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">1. Who We Are</h2>
            <p>
              This website is operated by the <strong>AlgoZenith SRMCEM Chapter</strong>, a campus technical learning
              community at Shri Ramswaroop Memorial College of Engineering and Management (SRMCEM). References to
              &ldquo;the chapter&rdquo;, &ldquo;we&rdquo;, or &ldquo;us&rdquo; mean the chapter&rsquo;s organizing
              leadership acting for educational and community activities.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">2. Information We Collect</h2>
            <p>We collect only the minimum information needed to run events, mentorship, and community activities:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Account &amp; Profile Details (Google Sign-In):</strong> When you sign in with Google, we receive
                your verified email address, name, and profile photo. You also provide your institution, course, branch,
                year of study, graduation year, and roll number (required for SRMCEM students). Optional fields include
                phone number, short bio, technical interests, and social links.
              </li>
              <li>
                <strong>Event Registrations (Account &amp; Guest):</strong> Name, email, institution, roll number, study
                year, branch, and answers to any event-specific registration questions. Guest registrations do not
                require an account and are issued a private cancellation/claim receipt.
              </li>
              <li>
                <strong>Attendance Records:</strong> Session check-in timestamps, attendance status, and recording
                method (organizer QR scan, self check-in QR, manual register, or spreadsheet import).{" "}
                <strong>We do not collect GPS or device location data for attendance.</strong>
              </li>
              <li>
                <strong>Certificates:</strong> Name snapshots, event details, participation/award category, unique
                issuance identifiers, revision history, and email delivery status (when mail delivery is enabled).
              </li>
              <li>
                <strong>Public Forms &amp; Submissions:</strong> Membership applications, contact messages, newsletter
                email subscriptions, competition team entries, and student project submissions.
              </li>
              <li>
                <strong>Administrative &amp; Security Logs:</strong> Append-only audit logs recording administrative
                actions (timestamp, actor, department, target record, and reason) without storing sensitive payloads or
                raw pass credentials.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">3. Private by Default</h2>
            <p>
              Student profiles, event registrations, QR passes, attendance histories, and certificates are{" "}
              <strong>private</strong> and never published to public pages or search engines. Only explicitly published
              chapter content (events, announcements, resources, gallery highlights, approved team cards, verified and
              consented success stories, and aggregate counts) is visible publicly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">4. How We Use Your Information</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Authenticate you securely via Google OAuth and manage role-based chapter permissions.</li>
              <li>Process event registrations, enforce seat limits and eligibility rules, and issue QR passes.</li>
              <li>Record attendance and reconcile session participation.</li>
              <li>Generate and deliver event certificates to eligible participants.</li>
              <li>Review organizing team applications, contact inquiries, and student project submissions.</li>
              <li>Send chapter announcements or newsletters if you opt in (you can unsubscribe at any time).</li>
              <li>Maintain platform security, prevent abuse, and keep audit trails for chapter accountability.</li>
            </ul>
            <p>We do not sell, rent, or trade your personal information to third parties.</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">5. Cookies, Offline Storage &amp; PWA</h2>
            <p>
              We use essential session cookies to keep you signed in securely and to protect OAuth and account-deletion
              flows. We do not use third-party advertising trackers.
            </p>
            <p>
              If you install the web app or choose to save an event pass for offline viewing, a copy of that pass is
              stored locally in your browser. Offline copies cannot reflect server-side cancellations or revocations
              until you reconnect, and you should clear saved passes and sign out when using a shared device.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">6. Photos, Testimonials &amp; Third-Party Services</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Photos &amp; Testimonials:</strong> Team portraits, gallery highlights, and student success
                stories are published only with consent. If you would like a photo or quote removed, contact us.
              </li>
              <li>
                <strong>Infrastructure &amp; External Links:</strong> The site uses Supabase (authentication, database,
                and storage), Google OAuth (sign-in), and optional Google Sheets/Gmail workflows controlled by the
                chapter for event operations and certificate delivery. External links (such as Google Drive albums,
                WhatsApp community invites, GitHub, and LinkedIn) are governed by their respective platforms&rsquo;
                privacy policies.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">7. Data Security</h2>
            <p>
              Access to private records is enforced server-side and at the database layer using PostgreSQL Row Level
              Security (RLS), short-lived signed storage URLs, and HMAC-signed pass and download credentials. Download
              tokens sent in certificate emails are placed in the URL fragment so they do not appear in server access
              logs. Public exports neutralize spreadsheet formula injection, and privileged credentials remain strictly
              server-side.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">8. Data Retention &amp; Account Deletion</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Account Deletion:</strong> Signed-in users can permanently delete their account from{" "}
                <strong>Dashboard &rarr; Settings</strong> after fresh Google re-authentication. Deletion immediately
                removes your profile, role assignments, and linked registrations, passes, attendance entries, and
                certificates from active systems, and sets audit log actor references to null.
              </li>
              <li>
                <strong>Guest Registrations:</strong> Unlinked guest records are never matched for deletion using an
                unverified email address. Contact the chapter if you need help updating or removing a guest record.
              </li>
              <li>
                <strong>Editorial Recycle Bin:</strong> Deleted editorial content (such as announcements, resources, or
                gallery items) may be retained in an internal recycle bin for up to 30 days to prevent accidental loss.
              </li>
              <li>
                <strong>Backups &amp; Exports:</strong> Periodic encrypted backups and historical event exports are
                restricted to authorized chapter leads and are reconciled during any recovery event.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">9. Your Choices &amp; Rights</h2>
            <p>You may review and update your profile information, cancel eligible event registrations before the event cutoff, unsubscribe from newsletters at <Link href="/unsubscribe" className="underline">our unsubscribe page</Link>, or request correction or removal of your personal data or published photos.</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">10. Changes to This Policy</h2>
            <p>
              We may update this policy as chapter practices or platform features evolve. Material updates will be
              reflected by the &ldquo;Last updated&rdquo; date above.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">11. Contact Us</h2>
            <p>
              For privacy questions, data removal requests, or photo consent concerns, please reach out via our{" "}
              <Link href="/contact" className="underline">Contact page</Link>
              {contactEmail ? (
                <>
                  {" "}or email{" "}
                  <a href={`mailto:${contactEmail}`} className="underline">{contactEmail}</a>
                </>
              ) : null}
              .
            </p>
          </section>
        </article>
      </Section>
    </>
  );
}
