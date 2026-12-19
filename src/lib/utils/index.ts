import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function formatDate(value?: string | null, withTime = false) {
  if (!value) return "To be announced";
  const d = new Date(value);
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });
}

export type EventStatus = "Upcoming" | "Ongoing" | "Completed";

export function eventStatus(startsAt: string, endsAt?: string | null): EventStatus {
  const now = Date.now();
  const start = new Date(startsAt).getTime();
  const end = endsAt ? new Date(endsAt).getTime() : start + 3 * 3600 * 1000;
  if (now < start) return "Upcoming";
  if (now <= end) return "Ongoing";
  return "Completed";
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export function pageParam(value: string | string[] | undefined, fallback = 1) {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function str(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function safeNext(next?: string | null, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") && !/[\\\s]/u.test(next) ? next : fallback;
}
