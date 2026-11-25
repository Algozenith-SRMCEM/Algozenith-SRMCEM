import Link from "next/link";
import { cn } from "@/lib/utils";

/** GET-form search plus category pills. Server-rendered, works without JS. */
export function FilterBar({ basePath, q, categories, active, param = "category", extra }: {
  basePath: string; q?: string; categories?: { value: string; label: string }[]; active?: string; param?: string;
  extra?: Record<string, string | undefined>;
}) {
  const link = (value?: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    Object.entries(extra ?? {}).forEach(([k, v]) => v && sp.set(k, v));
    if (value) sp.set(param, value);
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <div className="mb-8 space-y-4">
      <form action={basePath} className="flex gap-2" role="search">
        {active && <input type="hidden" name={param} value={active} />}
        <label htmlFor="q" className="sr-only">Search</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search" className="input max-w-md" />
        <button className="min-h-11 rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-2">Search</button>
      </form>
      {categories && (
        <div className="flex flex-wrap gap-2">
          {[{ value: "", label: "All" }, ...categories].map((c) => (
            <Link key={c.value || "all"} href={link(c.value || undefined)}
              className={cn("rounded-full border px-4 py-1.5 text-sm", (active ?? "") === c.value ? "border-brand bg-brand text-white" : "border-line bg-white text-slate-700 hover:border-brand")}>
              {c.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
