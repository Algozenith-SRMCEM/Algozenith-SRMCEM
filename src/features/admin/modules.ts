export type FieldType = "text" | "textarea" | "datetime" | "number" | "select" | "url" | "bool" | "tags" | "image" | "file" | "relation";

export interface AdminField {
  name: string; label: string; type: FieldType; required?: boolean; options?: string[];
  relation?: { table: string; label: string }; bucket?: string; hint?: string;
}

export interface AdminModule {
  key: string; label: string; table: string; titleField: string;
  columns: string[]; fields: AdminField[];
  statusField?: string; statuses?: string[]; publishedStatus?: string; publishedAtField?: string;
  slugFrom?: string; noCreate?: boolean; noDelete?: boolean; order?: { column: string; ascending: boolean };
  group: "Content" | "People" | "Operations";
  searchColumn?: string;
}

export const recyclable = new Set(["resources", "announcements", "mentors", "achievements", "stories", "gallery", "gallery-media", "team", "opportunities"]);

const CONTENT = ["draft", "published", "archived"];

export const modules: AdminModule[] = [
  { key: "events", label: "Events", table: "events", titleField: "title", group: "Content", slugFrom: "title", statusField: "status", statuses: ["draft","pending_approval","published","cancelled","archived"], publishedStatus: "published", searchColumn: "title",
    columns: ["title", "category", "starts_at", "status"], order: { column: "starts_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: ["Technical Workshops", "DSA Bootcamps", "Career Development", "Tech Talks", "SIH Bootcamps", "Orientation", "Networking"] },
      { name: "description", label: "Description", type: "textarea" },
      { name: "banner_url", label: "Banner image", type: "image" },
      { name: "starts_at", label: "Starts at", type: "datetime", required: true },
      { name: "ends_at", label: "Ends at", type: "datetime" },
      { name: "event_mode", label: "Event mode", type: "select", required: true, options: ["Offline","Online","Hybrid"] },
      { name: "venue", label: "Venue", type: "text" },
      { name: "speaker_name", label: "Speaker", type: "text" },
      { name: "speaker_bio", label: "Speaker bio", type: "textarea" },
      { name: "eligibility", label: "Eligibility", type: "text" },
      { name: "registration_deadline", label: "Registration deadline", type: "datetime" },
      { name: "capacity", label: "Capacity (blank = unlimited)", type: "number" },
      { name: "registration_mode", label: "Registration mode", type: "select", required: true, options: ["both","guest","account"] },
      { name: "eligible_years", label: "Eligible years", type: "text" },
      { name: "cancellation_deadline", label: "Cancellation deadline", type: "datetime" },
      { name: "recap", label: "Recap", type: "textarea" },
    ] },
  { key: "competitions", label: "Competitions", table: "competitions", titleField: "title", group: "Content", slugFrom: "title", statusField: "status", statuses: CONTENT, publishedStatus: "published", searchColumn: "title",
    columns: ["title", "kind", "registration_closes", "status"], order: { column: "created_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "kind", label: "Type", type: "select", required: true, options: ["DSA Contest", "Intra-college Hackathon", "Inter-college Hackathon", "Smart India Hackathon", "External Competition"] },
      { name: "description", label: "Description", type: "textarea" },
      { name: "banner_url", label: "Banner image", type: "image" },
      { name: "rules", label: "Rules", type: "textarea" },
      { name: "eligibility", label: "Eligibility", type: "text" },
      { name: "problem_statements", label: "Problem statements", type: "textarea" },
      { name: "registration_opens", label: "Registration opens", type: "datetime" },
      { name: "registration_closes", label: "Registration closes", type: "datetime" },
      { name: "submission_deadline", label: "Submission deadline", type: "datetime" },
      { name: "submission_instructions", label: "Submission instructions", type: "textarea" },
      { name: "submission_url", label: "Submission link", type: "url" },
      { name: "min_team_size", label: "Min team size", type: "number", required: true },
      { name: "max_team_size", label: "Max team size", type: "number", required: true },
    ] },
  { key: "teams", label: "Competition teams", table: "competition_teams", titleField: "name", group: "Content", statusField: "status", statuses: ["pending", "approved", "rejected"], noCreate: true, columns: ["name", "status", "created_at"], fields: [] },
  { key: "results", label: "Competition results", table: "competition_results", titleField: "title", group: "Content", columns: ["title", "rank", "published"],
    fields: [
      { name: "competition_id", label: "Competition", type: "relation", required: true, relation: { table: "competitions", label: "title" } },
      { name: "title", label: "Winner or result title", type: "text", required: true },
      { name: "rank", label: "Rank", type: "number" },
      { name: "notes", label: "Notes", type: "textarea" },
      { name: "published", label: "Published", type: "bool" },
    ] },
  { key: "categories", label: "Resource categories", table: "resource_categories", titleField: "name", group: "Content", slugFrom: "name", columns: ["name"], fields: [{ name: "name", label: "Name", type: "text", required: true }] },
  { key: "resources", label: "Resources", table: "resources", titleField: "title", group: "Content", statusField: "status", statuses: CONTENT, publishedStatus: "published", searchColumn: "title", columns: ["title", "resource_type", "status", "created_at"], order: { column: "created_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "category_id", label: "Category", type: "relation", relation: { table: "resource_categories", label: "name" } },
      { name: "resource_type", label: "Type", type: "select", required: true, options: ["pdf", "link", "video", "document"] },
      { name: "tags", label: "Tags", type: "tags", hint: "One per line" },
      { name: "external_url", label: "External link", type: "url", hint: "Use this or upload a file" },
      { name: "file_path", label: "Upload file (PDF, slides, docs; max 10 MB)", type: "file", bucket: "resource-files" },
    ] },
  { key: "team", label: "Team", table: "team_members", titleField: "full_name", group: "People", statusField: "status", statuses: CONTENT, publishedStatus: "published", searchColumn: "full_name", columns: ["full_name", "designation", "section", "status"], order: { column: "position", ascending: true },
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "designation", label: "Designation", type: "text", required: true },
      { name: "section", label: "Section", type: "select", required: true, options: ["Public Relations", "Content, Design and Social Media", "Photography", "Chapter Leadership", "Technical Team", "Event Management", "PR and Marketing", "Creative Design", "Video and Photography", "Content and Social Media", "Faculty Coordinator"] },
      { name: "branch", label: "Branch", type: "text" },
      { name: "term", label: "Roster start year for annual handover", type: "number" },
      { name: "academic_year", label: "Academic year", type: "text" },
      { name: "bio", label: "Short introduction", type: "textarea" },
      { name: "photo_url", label: "Photo", type: "image" },
      { name: "skills", label: "Skills", type: "tags", hint: "One per line" },
      { name: "linkedin_url", label: "LinkedIn", type: "url" },
      { name: "github_url", label: "GitHub", type: "url" },
      { name: "is_alumni", label: "Alumni / former leadership", type: "bool" },
      { name: "position", label: "Order", type: "number", required: true },
    ] },
  { key: "mentors", label: "Mentors", table: "mentors", titleField: "full_name", group: "People", statusField: "status", statuses: CONTENT, publishedStatus: "published", columns: ["full_name", "kind", "status"],
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "kind", label: "Kind", type: "select", required: true, options: ["Senior Student", "Club Member", "Alumni", "Guest Mentor"] },
      { name: "expertise", label: "Expertise", type: "tags", hint: "One per line" },
      { name: "intro", label: "Introduction", type: "textarea" },
      { name: "photo_url", label: "Photo", type: "image" },
      { name: "contact_url", label: "Request / contact link", type: "url" },
    ] },
  { key: "gallery", label: "Gallery albums", table: "gallery_albums", titleField: "title", group: "Content", slugFrom: "title", statusField: "status", statuses: CONTENT, publishedStatus: "published", columns: ["title", "category", "status"],
    fields: [
      { name: "drive_url", label: "Public Google Drive album", type: "url", hint: "Check visitor permissions and portrait consent before publishing." },
      { name: "title", label: "Album title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: ["Workshops", "Bootcamps", "Hackathons", "Competitions", "Orientation", "Team Activities", "Guest Sessions"] },
      { name: "event_id", label: "Related event", type: "relation", relation: { table: "events", label: "title" } },
    ] },
  { key: "gallery-media", label: "Gallery photos", table: "gallery_media", titleField: "caption", group: "Content", columns: ["caption", "position", "created_at"],
    fields: [
      { name: "album_id", label: "Album", type: "relation", required: true, relation: { table: "gallery_albums", label: "title" } },
      { name: "url", label: "Photo (JPEG, PNG or WebP, max 5 MB)", type: "image", required: true },
      { name: "caption", label: "Caption", type: "text" },
      { name: "position", label: "Order", type: "number" },
    ] },
  { key: "announcements", label: "Announcements", table: "announcements", titleField: "title", group: "Content", slugFrom: "title", statusField: "status", statuses: CONTENT, publishedStatus: "published", publishedAtField: "published_at", searchColumn: "title", columns: ["title", "category", "status", "published_at"], order: { column: "created_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: ["Event Announcements", "Hackathon Opportunities", "Coding Challenges", "Technical Articles", "Learning Resources", "Event Recaps", "Student Achievements"] },
      { name: "excerpt", label: "Summary", type: "textarea" },
      { name: "body", label: "Body", type: "textarea", required: true },
      { name: "cover_url", label: "Cover image", type: "image" },
      { name: "featured", label: "Featured", type: "bool" },
    ] },
  { key: "applications", label: "Membership applications", table: "membership_applications", titleField: "full_name", group: "Operations", statusField: "status", statuses: ["pending", "under_review", "approved", "rejected"], noCreate: true, searchColumn: "full_name", columns: ["full_name", "college_email", "branch", "year", "status"], order: { column: "created_at", ascending: false },
    fields: [{ name: "admin_notes", label: "Internal notes", type: "textarea" }] },
  { key: "messages", label: "Contact messages", table: "contact_messages", titleField: "subject", group: "Operations", statusField: "status", statuses: ["new", "read", "replied"], noCreate: true, columns: ["name", "email", "subject", "status"], order: { column: "created_at", ascending: false }, fields: [] },
  { key: "projects", label: "Student projects", table: "projects", titleField: "title", group: "Operations", statusField: "status", statuses: ["pending", "approved", "rejected"], publishedStatus: "approved", noCreate: true, searchColumn: "title", columns: ["title", "member_names", "status"], order: { column: "created_at", ascending: false },
    fields: [{ name: "featured", label: "Featured on home page", type: "bool" }, { name: "cover_url", label: "Cover image", type: "image" }] },
  { key: "opportunities", label: "Opportunities", table: "opportunities", titleField: "title", group: "Content", statusField: "status", statuses: ["open", "closed"], publishedStatus: "open", columns: ["title", "category", "deadline", "status"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: ["Internship", "Hackathon", "Scholarship", "Workshop", "Developer Program", "Conference"] },
      { name: "source", label: "Source", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "eligibility", label: "Eligibility", type: "text" },
      { name: "deadline", label: "Deadline", type: "datetime" },
      { name: "apply_url", label: "Official application link", type: "url", required: true },
    ] },
  { key: "stories", label: "Success stories", table: "success_stories", titleField: "name", group: "Content", statusField: "status", statuses: CONTENT, publishedStatus: "published", columns: ["name", "department", "status"],
    fields: [
      { name: "name", label: "Student name", type: "text", required: true },
      { name: "department", label: "Department", type: "text" },
      { name: "year", label: "Year", type: "text" },
      { name: "achievement", label: "Verified achievement", type: "text" },
      { name: "quote", label: "Testimonial", type: "textarea", required: true },
      { name: "photo_url", label: "Photo (only with the student's permission)", type: "image" },
      { name: "linkedin_url", label: "LinkedIn", type: "url" },
      { name: "github_url", label: "GitHub", type: "url" },
      { name: "position", label: "Order", type: "number" },
      { name: "verified", label: "Achievement verified and consent obtained", type: "bool", required: true },
    ] },
  { key: "achievements", label: "Achievements", table: "achievements", titleField: "title", group: "Content", statusField: "status", statuses: CONTENT, publishedStatus: "published", columns: ["title", "student_name", "status"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "student_name", label: "Student", type: "text" },
      { name: "org_name", label: "Competition or company", type: "text" },
      { name: "photo_url", label: "Photo", type: "image" },
      { name: "featured", label: "Featured", type: "bool" },
    ] },
  { key: "subscribers", label: "Newsletter subscribers", table: "newsletter_subscribers", titleField: "email", group: "Operations", noCreate: true, columns: ["email", "created_at", "unsubscribed_at"], order: { column: "created_at", ascending: false }, fields: [] },
  { key: "audit", label: "Audit log", table: "audit_logs", titleField: "action", group: "Operations", noCreate: true, noDelete: true, searchColumn: "module", columns: ["action", "module", "department", "actor_id", "record_id", "created_at"], order: { column: "created_at", ascending: false }, fields: [] },
];

export const moduleMap = Object.fromEntries(modules.map((m) => [m.key, m])) as Record<string, AdminModule>;
