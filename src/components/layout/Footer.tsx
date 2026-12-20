import Link from "next/link";
import { Github, Linkedin, Instagram, Mail } from "lucide-react";
import { Crest, Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";
import { footerLinks, site } from "@/config/site";
import { NewsletterForm } from "@/features/forms/NewsletterForm";

export function Footer({ settings }: { settings: Record<string, string> }) {
  const socials = [
    { key: "github_url", label: "GitHub", Icon: Github },
    { key: "linkedin_url", label: "LinkedIn", Icon: Linkedin },
    { key: "instagram_url", label: "Instagram", Icon: Instagram },
  ].filter((s) => settings[s.key]);

  return (
    <footer className="bg-navy text-surface/90">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo dark />
          <Crest />
          <p className="text-sm leading-relaxed">{site.description}</p>
          <p className="text-xs">AlgoZenith (parent platform) &rarr; SRMCEM Chapter (campus community)</p>
          {socials.length > 0 && (
            <div className="flex gap-3">
              {socials.map(({ key, label, Icon }) => (
                <a key={key} href={settings[key]} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-none border border-white/25 transition-colors duration-150 hover:border-ink hover:bg-brand hover:text-ink">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>
        <FooterCol title="Quick links" links={footerLinks.quick} />
        <FooterCol title="Learning" links={footerLinks.learning} />
        <div className="space-y-4">
          <h3 className="font-heading text-sm font-bold text-white">Stay in the loop</h3>
          <NewsletterForm />
          {settings.contact_email && (
            <a href={`mailto:${settings.contact_email}`} className="flex items-center gap-2 text-sm hover:text-white">
              <Mail className="h-4 w-4" />{settings.contact_email}
            </a>
          )}
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs">
          <p>&copy; {new Date().getFullYear()} {site.name} {site.chapter}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms and Conditions</Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="mb-4 font-heading text-sm font-bold text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
