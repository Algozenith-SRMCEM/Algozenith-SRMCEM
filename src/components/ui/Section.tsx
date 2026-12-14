import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

export function Section({ tone = "light", id, className, children }: {
  tone?: "light" | "white" | "dark" | "dark2"; id?: string; className?: string; children: React.ReactNode;
}) {
  const tones = {
    light: "bg-surface text-ink",
    white: "bg-white text-ink",
    dark: "bg-navy text-white",
    dark2: "bg-navy-2 text-white",
  };
  return (
    <section id={id} className={cn("py-16 sm:py-20", tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({ title, text, dark, action }: {
  title: string; text?: string; dark?: boolean; action?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12">
      <div className="max-w-2xl">
        <h2 className="text-[var(--text-heading)] font-extrabold leading-[1.1] tracking-[-0.02em]">{title}</h2>
        {text && <p className={cn("mt-3 text-base leading-relaxed", dark ? "text-slate-300" : "text-mute")}>{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <header className="border-b border-line bg-surface py-14 text-ink sm:py-16">
      <Container>
        <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mute">{text}</p>}
        {children}
      </Container>
    </header>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-none border border-ink bg-white p-10 text-center shadow-brutal-lg">
      <p className="font-heading text-lg font-bold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-mute">{text}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
