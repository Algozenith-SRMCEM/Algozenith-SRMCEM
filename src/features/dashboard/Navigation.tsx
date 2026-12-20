"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { House, CalendarDays, Ticket, Award, UserRound, ClipboardCheck, Bell, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const primary = [
  ["Home", "", House], ["Events", "/registrations", CalendarDays], ["Passes", "/passes", Ticket],
  ["Certificates", "/certificates", Award], ["Profile", "/profile", UserRound],
] as const;
const more = [
  ["Attendance", "/attendance", ClipboardCheck], ["Notifications", "/notifications", Bell],
  ["Settings", "/settings", Settings],
] as const;

export function Navigation() {
  const path = usePathname();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  function item([label, suffix, Icon]: typeof primary[number] | typeof more[number]) {
    const href = "/dashboard" + suffix;
    const current = path === href;
    return (
      <Link key={href} href={href} aria-current={current ? "page" : undefined}
        className={cn("flex min-h-12 items-center justify-center gap-1 border border-transparent font-ui font-semibold md:justify-start md:gap-3 md:px-3 md:text-sm",
          current ? "border-ink bg-brand" : "hover:bg-white")}>
        <Icon size={18} aria-hidden />{label}
      </Link>
    );
  }
  return (
    <nav aria-label="Student dashboard" className="md:sticky md:top-24">
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink bg-surface pb-[env(safe-area-inset-bottom)] text-[clamp(0.625rem,2.9vw,0.8rem)] max-md:[&>a]:flex-col md:static md:grid-cols-1 md:border-0 md:pb-0">
        {primary.map(item)}
      </div>
      <div className="flex flex-wrap justify-between border-b border-line text-xs max-md:[&_svg]:hidden md:grid md:justify-stretch md:border-b-0 md:border-t">
        {more.map(item)}
      </div>
      {offline && <p role="status" className="mt-3 border border-ink bg-white p-3 text-sm">Offline. Reconnect and refresh for current records.</p>}
    </nav>
  );
}
