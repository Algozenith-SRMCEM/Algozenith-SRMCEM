import { Children, type ReactNode } from "react";

export function Panel({ title, empty, children, action }: {
  title: string; empty: string; children: ReactNode; action?: ReactNode;
}) {
  const items = Children.toArray(children);
  return (
    <section className="space-y-4 border border-ink bg-white p-5 shadow-brutal-sm">
      <h2 className="text-2xl font-bold">{title}</h2>
      {items.length ? <ul className="divide-y divide-line [&>li]:py-3">{items}</ul> : <p className="text-mute">{empty}</p>}
      {action}
    </section>
  );
}
