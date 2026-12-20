"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { nav } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Navbar({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  return <Navigation key={pathname} pathname={pathname} signedIn={signedIn} />;
}

function Navigation({ signedIn, pathname }: { signedIn: boolean; pathname: string }) {
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setDropdown(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setDropdown(false); setOpen(false); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const cta = signedIn ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Log in" };

  return (
    <header
      className={cn(
        "z-50 transition-[background-color,border-color] duration-200 ease-expo",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        isHome && !scrolled && !open
          ? "border-b border-transparent bg-surface/80 backdrop-blur-sm"
          : "border-b border-line bg-surface/95 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 font-ui">
            {nav.map((item) =>
              item.children ? (
                <li key={item.label} ref={ref} className="relative">
                  <button
                    aria-expanded={dropdown}
                    aria-haspopup="true"
                    onClick={() => setDropdown((v) => !v)}
                    className={cn(
                      "flex items-center gap-1 rounded-none px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                      active(item.href)
                        ? "border border-ink bg-brand text-ink"
                        : "border border-transparent text-ink/80 hover:text-ink",
                    )}
                  >
                    {item.label}
                    <ChevronDown className={cn("h-4 w-4 transition-transform duration-200 ease-expo", dropdown && "rotate-180")} />
                  </button>
                  {dropdown && (
                    <ul className="absolute left-0 top-full mt-2 w-72 rounded-none border border-ink bg-white p-2 text-ink shadow-brutal-lg">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-none px-3 py-2.5 transition-colors duration-150 hover:bg-surface">
                            <span className="block font-ui text-sm font-semibold">{c.label}</span>
                            <span className="block text-sm text-mute">{c.desc}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active(item.href) ? "page" : undefined}
                    className={cn(
                      "rounded-none px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                      active(item.href)
                        ? "border border-ink bg-brand text-ink"
                        : "border border-transparent text-ink/80 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="hidden lg:block">
          <ButtonLink href={cta.href} variant="dark" className="bg-navy-2 hover:bg-navy">{cta.label}</ButtonLink>
        </div>
        <button
          className="grid h-11 w-11 place-items-center rounded-none border border-ink bg-white text-ink shadow-brutal-sm lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-ink bg-surface px-4 pb-6 pt-2 text-ink lg:hidden">
          <ul className="space-y-1 font-ui">
            {nav.flatMap((i) => (i.children ? [{ label: i.label, href: i.href }, ...i.children.slice(1)] : [i])).map((i) => (
              <li key={i.href + i.label}>
                <Link
                  href={i.href}
                  className={cn(
                    "block rounded-none px-3 py-3 text-base font-medium",
                    active(i.href) ? "border border-ink bg-brand text-ink" : "text-ink",
                  )}
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href={cta.href} variant="dark" className="mt-4 w-full">{cta.label}</ButtonLink>
        </nav>
      )}
    </header>
  );
}
