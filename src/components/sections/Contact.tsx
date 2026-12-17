"use client";

import { ArrowUpRight, Check, Copy, FileDown, Mail } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/app/i18n";

export function Contact({ content, siteConfig }: {
  content: Dictionary["contactContent"];
  siteConfig: Dictionary["siteConfig"];
}) {
  const [status, setStatus] = useState<"copied" | "copyError" | null>(null);
  const feedback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(feedback.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setStatus("copied");
    } catch {
      setStatus("copyError");
    }
    clearTimeout(feedback.current);
    feedback.current = setTimeout(() => setStatus(null), 3000);
  }

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="site-shell-wide">
        <h2 id="contact-title" className="type-section-title">{content.headline}</h2>
        <p className="invitation">{content.body}</p>
        <div className="outreach">
          <a className="btn btn-primary" href={`mailto:${siteConfig.email}`}>
            <Mail size={19} />{content.primaryCta}<ArrowUpRight size={16} />
          </a>
          <a className="btn btn-secondary" href={siteConfig.resumeUrl} target="_blank" rel="noreferrer">
            <FileDown size={19} />{content.secondaryCta}
          </a>
          <a className="btn btn-secondary" href={siteConfig.linkedInUrl} target="_blank" rel="noreferrer">
            <Image src="/linkedln-icon.svg" alt="" width={19} height={19} />{content.tertiaryCta}
          </a>
          <a className="btn btn-secondary" href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
            <Image src="/github-outline.svg" alt="" width={19} height={19} />{content.githubCta}
          </a>
        </div>
        <div className="email-line">
          <a href={`mailto:${siteConfig.email}`}>{content.contactLine}</a>
          <button type="button" onClick={copyEmail} aria-label={content.copy} title={content.copy}>
            {status === "copied" ? <Check size={18}/> : <Copy size={17}/>}
          </button>
          <span role="status">{status && content[status]}</span>
        </div>
        <div className="contact-roles">
          <p>{content.lookingForTitle}</p>
          <ul>
            {content.lookingFor.map(role => <li key={role}>{role}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
