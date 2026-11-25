export interface EventRow {
  id: string; slug: string; title: string; description: string | null; category: string;
  banner_url: string | null; starts_at: string; ends_at: string | null; venue: string | null;
  meeting_url: string | null; speaker_name: string | null; speaker_bio: string | null;
  eligibility: string | null; registration_deadline: string | null; capacity: number | null;
  status: string; recap: string | null; is_demo: boolean;
}
export interface CompetitionRow {
  id: string; slug: string; title: string; description: string | null; kind: string;
  banner_url: string | null; rules: string | null; eligibility: string | null;
  problem_statements: string | null; registration_opens: string | null; registration_closes: string | null;
  submission_deadline: string | null; submission_instructions: string | null; submission_url: string | null;
  min_team_size: number; max_team_size: number; status: string; is_demo: boolean;
}
export interface ResourceRow {
  id: string; title: string; description: string | null; category_id: string | null; tags: string[] | null;
  resource_type: string; external_url: string | null; file_path: string | null; created_at: string;
}
export interface PostRow {
  id: string; slug: string; title: string; excerpt: string | null; body: string | null; category: string;
  cover_url: string | null; featured: boolean; published_at: string | null;
}
export interface TeamMemberRow {
  id: string; full_name: string; designation: string; section: string; branch: string | null;
  academic_year: string | null; bio: string | null; photo_url: string | null; skills: string[] | null;
  linkedin_url: string | null; github_url: string | null; is_alumni: boolean;
}
export interface ProjectRow {
  id: string; slug: string; title: string; description: string; problem: string | null; cover_url: string | null;
  tech_stack: string[] | null; github_url: string | null; live_url: string | null; demo_video_url: string | null;
  member_names: string | null; status: string; featured: boolean;
}
export interface TopicRow {
  id: string; path_id: string; slug: string; title: string; intro: string | null; objectives: string[] | null;
  prerequisites: string[] | null; outline: string[] | null; practice_problems: { title: string; url: string }[] | null;
  position: number;
}
export interface PathRow { id: string; slug: string; title: string; description: string | null; category: string; position: number }
