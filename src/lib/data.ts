import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type Row = Record<string, unknown> & { id: string };

type Opts = {
  select?: string;
  eq?: Record<string, string | number | boolean>;
  gte?: Record<string, string>;
  lt?: Record<string, string>;
  search?: { column: string; term?: string };
  order?: { column: string; ascending?: boolean };
  page?: number;
  pageSize?: number;
  limit?: number;
};

/** Reads rows through the signed-in/anon client so RLS decides what is visible.
 *  Returns empty results (never fake data) if Supabase is not configured or the query fails. */
export async function fetchRows<T = Row>(table: string, opts: Opts = {}): Promise<{ rows: T[]; count: number }> {
  if (!isSupabaseConfigured()) return { rows: [], count: 0 };
  try {
    const supabase = await createClient();
    let q = supabase.from(table).select(opts.select ?? "*", { count: "exact" });
    for (const [k, v] of Object.entries(opts.eq ?? {})) q = q.eq(k, v);
    for (const [k, v] of Object.entries(opts.gte ?? {})) q = q.gte(k, v);
    for (const [k, v] of Object.entries(opts.lt ?? {})) q = q.lt(k, v);
    if (opts.search?.term) {
      const safe = opts.search.term.replace(/[%,()]/g, " ").trim();
      if (safe) q = q.ilike(opts.search.column, `%${safe}%`);
    }
    if (opts.order) q = q.order(opts.order.column, { ascending: opts.order.ascending ?? true });
    if (opts.page && opts.pageSize) {
      const from = (opts.page - 1) * opts.pageSize;
      q = q.range(from, from + opts.pageSize - 1);
    } else if (opts.limit) {
      q = q.limit(opts.limit);
    }
    const { data, count, error } = await q;
    if (error) return { rows: [], count: 0 };
    return { rows: (data ?? []) as unknown as T[], count: count ?? 0 };
  } catch {
    return { rows: [], count: 0 };
  }
}

export async function fetchOne<T = Row>(table: string, column: string, value: string, extraEq: Record<string, string> = {}) {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    let q = supabase.from(table).select("*").eq(column, value);
    for (const [k, v] of Object.entries(extraEq)) q = q.eq(k, v);
    const { data } = await q.maybeSingle();
    return (data as T | null) ?? null;
  } catch {
    return null;
  }
}

export async function countRows(table: string, eq: Record<string, string> = {}) {
  if (!isSupabaseConfigured()) return 0;
  try {
    const supabase = await createClient();
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    for (const [k, v] of Object.entries(eq)) q = q.eq(k, v);
    const { count } = await q;
    return count ?? 0;
  } catch {
    return 0;
  }
}
