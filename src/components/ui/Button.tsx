import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "dark" | "danger";

const styles: Record<Variant, string> = {
  primary: "border border-ink bg-brand text-ink shadow-brutal-sm hover:bg-brand-dark hover:shadow-brutal",
  secondary: "border border-ink bg-white text-ink shadow-brutal-sm hover:bg-surface hover:shadow-brutal",
  dark: "border border-ink bg-navy text-white shadow-brutal-sm hover:bg-navy-2 hover:shadow-brutal",
  ghost: "text-ink hover:bg-brand/40",
  danger: "border border-ink bg-red-600 text-white shadow-brutal-sm hover:bg-red-700",
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-none px-5 py-2.5 font-ui text-sm font-semibold transition-[transform,box-shadow,background-color,color] duration-200 ease-expo disabled:cursor-not-allowed disabled:opacity-60";

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, styles[variant], className);
}

export function ButtonLink({ href, variant = "primary", className, children, ...rest }: {
  href: string; variant?: Variant; className?: string; children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const external = /^https?:/.test(href);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, className)} {...rest}>
        {children}
      </a>
    );
  }
  return <Link href={href} className={buttonClass(variant, className)} {...rest}>{children}</Link>;
}

export function Button({ variant = "primary", className, ...props }: { variant?: Variant } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
