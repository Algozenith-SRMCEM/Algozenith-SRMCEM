import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui/Section";
import { fetchRows } from "@/lib/data";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms of use for the AlgoZenith SRMCEM Chapter website, events, attendance, and certificates.",
};

const UPDATED_ON = "21 December 2026";

export default async function TermsPage() {
  const { rows } = await fetchRows<{ key: string; value: string }>("site_settings", {
    select: "key,value",
    eq: { key: "contact_email" },
  });
  const contactEmail = rows[0]?.value?.trim();

  return (
    <>
      <PageHeader
        title="Terms and Conditions"
        text={`Last updated: ${UPDATED_ON}. Guidelines for using the AlgoZenith SRMCEM Chapter website and participating in chapter activities.`}
      />
      <Section tone="white">
        <article className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-ink/85 sm:text-base">
          <div className="rounded-none border border-ink bg-surface p-4 text-sm text-ink shadow-brutal-sm">
            <strong>Review notice:</strong> This draft reflects how the platform operates and should be reviewed and approved by the chapter leadership and college authorities before public launch.
          </div>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the <strong>AlgoZenith SRMCEM Chapter</strong> website, registering for events, or
              participating in chapter programs, you agree to these Terms and Conditions and our{" "}
              <Link href="/privacy" className="underline">Privacy Policy</Link>. If you do not agree, please do not use
              the platform.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">2. Eligibility &amp; Accounts</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Sign-in is provided exclusively through Google OAuth with a verified email address.</li>
              <li>You agree to provide accurate academic and registration details (including your institution and roll number where required).</li>
              <li>You are responsible for keeping your Google account secure and for signing out on shared devices.</li>
              <li>Chapter roles and administrative permissions are granted solely through explicit verified invitations and expiring event grants. Public team designations alone do not grant platform privileges.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">3. Event Registrations &amp; Passes</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Events may be open to signed-in accounts, guests, or both, subject to published seat limits, registration deadlines, and eligible study years.</li>
              <li>Duplicate registrations for the same event are not permitted. Seat allocation is confirmed only when the registration succeeds on the server.</li>
              <li>Event passes (QR codes) and guest receipts are personal and non-transferable. Do not share your pass publicly.</li>
              <li>Registrations cancelled before the published cancellation deadline release the seat and immediately revoke the associated pass.</li>
              <li>The chapter may update event schedules, venues, meeting links, or cancel events when necessary. Material changes to published events go through chapter lead review.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">4. Attendance Integrity</h2>
            <p>
              Attendance is recorded during active session windows via organizer QR scanning, participant self check-in
              codes, manual register verification, or approved spreadsheet imports. Sharing session check-in QR codes
              with absent individuals, impersonating another participant, or attempting to falsify attendance is
              prohibited and may result in disqualification from certificates or future events.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">5. Certificates</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Certificates are issued based on each event&rsquo;s published eligibility criteria (such as finalized attendance thresholds, mandatory sessions, or verified organizer/winner status).</li>
              <li>Certificate names and details are snapshotted at issuance. Later profile edits do not automatically alter previously issued certificates.</li>
              <li>The chapter may revoke or reissue a certificate to correct errors or address misconduct. Revoked certificates and their download links become invalid.</li>
              <li>Private certificate download links are intended only for the recipient and may expire after the validity window.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">6. Community Conduct &amp; Submissions</h2>
            <p>When participating in events, community groups, competitions, or submitting projects and forms, you agree to:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Treat fellow students, mentors, speakers, and organizers with respect; harassment, hate speech, or disruptive behavior will not be tolerated.</li>
              <li>Submit only original work or properly credited projects that you have the right to share.</li>
              <li>Avoid uploading malicious files, spam, unlawful content, or attempting to probe, exploit, or disrupt the website, its APIs, or its rate limits.</li>
              <li>Respect college policies and academic integrity rules during contests and hackathons.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">7. Content &amp; Intellectual Property</h2>
            <p>
              AlgoZenith and SRMCEM names, logos, and chapter branding remain the property of their respective owners.
              Learning resources, event materials, and website content are provided for educational, non-commercial use.
              Student project submissions remain the intellectual property of their creators; by submitting a project for
              showcase, you grant the chapter permission to display the approved entry and link on the website.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">8. Availability &amp; Maintenance</h2>
            <p>
              The platform is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. Super Admins may
              temporarily enable maintenance mode for updates, security fixes, or recovery. We do not guarantee
              uninterrupted access, especially during third-party service outages or quota limits (such as email
              delivery quotas).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">9. Limitation of Liability</h2>
            <p>
              To the extent permitted by applicable law, the AlgoZenith SRMCEM Chapter, its student organizers, faculty
              coordinators, and the college are not liable for any indirect, incidental, or consequential damages
              arising from your use of the website, external links, third-party services, or reliance on learning
              resources and opportunity listings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">10. Changes to These Terms</h2>
            <p>
              We may revise these Terms from time to time. Continued use of the website after updates are posted
              constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-ink sm:text-2xl">11. Contact</h2>
            <p>
              If you have questions about these Terms or need to report a violation, please use our{" "}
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
