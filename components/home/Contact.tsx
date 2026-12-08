import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import type { SiteConfig, Profile } from "@/content/types";

/** 联系板块：邮箱按钮（mailto）+ 社交链接 */
export function Contact({ site, profile }: { site: SiteConfig; profile: Profile }) {
  return (
    <section id="contact" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader label="Contact" title={site.contactHeading} titleId="contact-title" />
        <p className="mt-4 max-w-xl text-base text-foreground-secondary">{profile.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="primary" href={`mailto:${profile.email}`}>
            发邮件
          </Button>
          {profile.socials.map((social) => (
            <Button key={social.href} variant="secondary" href={social.href} external>
              {social.label}
            </Button>
          ))}
        </div>
      </Container>
    </section>
  );
}
