import Link from "next/link";

export function Pagination({ page, total, pageSize, basePath, params }: {
  page: number; total: number; pageSize: number; basePath: string; params: Record<string, string | undefined>;
}) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v && sp.set(k, v));
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3 text-sm">
      {page > 1 && <Link className="rounded-lg border border-line bg-white px-4 py-2 hover:border-brand" href={href(page - 1)}>Previous</Link>}
      <span className="text-slate-600">Page {page} of {pages}</span>
      {page < pages && <Link className="rounded-lg border border-line bg-white px-4 py-2 hover:border-brand" href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
