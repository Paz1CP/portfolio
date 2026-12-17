import Image from "next/image";
import { ArrowRight, ArrowUpRight, FileDown, Mail } from "lucide-react";
import type { Dictionary } from "@/app/i18n";

export function Hero({ content, siteConfig, projects, onOpen }: {
  content: Dictionary["heroContent"];
  siteConfig: Dictionary["siteConfig"];
  projects: Dictionary["experienceContent"]["items"];
  onOpen: (slug: string) => void;
}) {
  return (
    <section id="hero" className="cover" aria-labelledby="portfolio-hero-title">
      <div className="site-shell-wide">
        <div className="cover-stage">
          <div className="cover-copy">
            <p className="cover-name">{siteConfig.name}</p>
            <p className="cover-role">{siteConfig.role}</p>
            <h1 id="portfolio-hero-title" className="type-section-title" tabIndex={-1}>{content.headline}</h1>
            <p className="cover-summary">{content.subheadline}</p>
            <div className="cover-actions">
              <a className="btn btn-primary" href={`mailto:${siteConfig.email}`} aria-label={content.primaryAriaLabel}>
                <Mail size={18} />{content.primaryCta}<ArrowUpRight size={16} />
              </a>
              <a className="btn btn-secondary" href={siteConfig.resumeUrl} target="_blank" rel="noreferrer" aria-label={content.secondaryAriaLabel}>
                <FileDown size={18} />{content.secondaryCta}
              </a>
              <a className="messenger" target="_blank" rel="noreferrer" aria-label={content.whatsappAriaLabel}
                href={`https://wa.me/51973886687?text=${encodeURIComponent(content.whatsappMessage)}`}>
                <Image src="/images/editorial/message.webp" alt="" width={44} height={44} loading="eager" />
              </a>
            </div>
          </div>
          <div className="sitting">
            <div className="threads threads-back" />
            <div className="sitting-photo">
              <Image src="/images/editorial/portrait.webp" alt={content.portraitAlt} width={1086} height={1448} preload />
            </div>
            <div className="threads threads-front" />
            <Image className="autograph" src="/images/editorial/signature.webp" alt="" width={800} height={320} loading="eager" />
          </div>
        </div>
        <nav className="work-index" aria-label={content.projectIndex}>
          {projects.map(item => (
            <button key={item.slug} id={`hero-${item.slug}-trigger`} type="button"
              aria-haspopup="dialog" onClick={() => onOpen(item.slug)}>
              <Image src={item.logo} alt="" width={28} height={28} />
              {item.company.split(" · ")[0].replace(" S.A.S.", "")}
              <ArrowRight size={16} aria-hidden />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
