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
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3 font-ui text-sm">
      {page > 1 && (
        <Link className="rounded-none border border-ink bg-white px-4 py-2 font-medium text-ink shadow-brutal-sm transition-colors duration-150 hover:bg-brand" href={href(page - 1)}>
          Previous
        </Link>
      )}
      <span className="tabular-nums text-mute">Page {page} of {pages}</span>
      {page < pages && (
        <Link className="rounded-none border border-ink bg-white px-4 py-2 font-medium text-ink shadow-brutal-sm transition-colors duration-150 hover:bg-brand" href={href(page + 1)}>
          Next
        </Link>
      )}
    </nav>
  );
}
