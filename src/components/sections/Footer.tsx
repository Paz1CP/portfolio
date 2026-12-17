import { ArrowUp } from "lucide-react";
import type { Dictionary } from "@/app/i18n";

export function Footer({ content, siteConfig, note }: {
  content: Dictionary["footerContent"];
  siteConfig: Dictionary["siteConfig"];
  note: string;
}) {
  return (
    <footer className="colophon site-shell-wide">
      <p>© {new Date().getFullYear()} {siteConfig.name}</p>
      <p>{note}</p>
      <a href="#hero">{content.backToTop}<ArrowUp size={17} /></a>
    </footer>
  );
}
