import { z } from "zod";

const phone = z.string().trim().regex(/^\+?[0-9\s-]{10,15}$/, "Enter a valid phone number");
const optionalUrl = z
  .string()
  .trim()
  .url("Enter a full link starting with https://")
  .optional()
  .or(z.literal(""));

export const joinSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  collegeEmail: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone,
  branch: z.string().trim().min(2, "Select your branch"),
  year: z.enum(["1", "2", "3", "4"], { errorMap: () => ({ message: "Select your year" }) }),
  interests: z.array(z.string()).min(1, "Choose at least one area"),
  skillLevel: z.enum(["Beginner", "Intermediate", "Advanced"], {
    errorMap: () => ({ message: "Select your skill level" }),
  }),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  reason: z.string().trim().min(20, "Tell us a bit more (20+ characters)").max(1000),
  consent: z.literal(true, { errorMap: () => ({ message: "Consent is required to apply" }) }),
  company_website: z.string().max(0).optional(), // honeypot
});
export type JoinInput = z.infer<typeof joinSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  subject: z.string().trim().min(3, "Add a subject").max(150),
  message: z.string().trim().min(10, "Message is too short").max(2000),
  company_website: z.string().max(0).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm consent" }) }),
  company_website: z.string().max(0).optional(),
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().uuid(),
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone,
  branch: z.string().trim().min(2, "Select your branch"),
  year: z.enum(["1", "2", "3", "4"], { errorMap: () => ({ message: "Select your year" }) }),
});
export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  phone: phone.optional().or(z.literal("")),
  branch: z.string().trim().max(60).optional(),
  year: z.enum(["1", "2", "3", "4"]).optional().or(z.literal("")),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  bio: z.string().trim().max(500).optional(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const projectSchema = z.object({
  title: z.string().trim().min(3, "Add a project name").max(120),
  problem: z.string().trim().min(10, "Describe the problem").max(600),
  description: z.string().trim().min(20, "Add a longer description").max(3000),
  techStack: z.string().trim().min(2, "List the technologies").max(300),
  members: z.string().trim().max(300).optional(),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  demoVideoUrl: optionalUrl,
});
export type ProjectInput = z.infer<typeof projectSchema>;

export type ActionResult = { ok: boolean; message: string; fieldErrors?: Record<string, string[] | undefined> };
