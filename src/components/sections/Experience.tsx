"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { Dictionary } from "@/app/i18n";
import { FeaturedTools, ProductArt, ProjectLinks } from "./ProjectPresentation";

export function Experience({ content, studies, onOpen }: {
  content: Dictionary["experienceContent"];
  studies: Dictionary["caseStudies"];
  onOpen: (slug: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <section id="experience" className="experience" aria-labelledby="experience-title">
      <div className="site-shell-wide">
        <header className="experience__header">
          <div>
            <p className="type-eyebrow">{content.eyebrow}</p>
            <h2 id="experience-title" className="type-section-title" tabIndex={-1}>{content.headline}</h2>
          </div>
          <p className="experience__intro">{content.intro}</p>
        </header>
        <div className="experience__timeline">
          {content.items.map(item => {
            const study = studies.find(entry => entry.slug === item.slug);
            if (!study) return null;
            return (
              <motion.article key={item.slug} className="experience-item" data-project={item.slug}
                initial={reduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "100px" }}
                transition={{ duration: reduced ? 0 : 0.52, ease: [0.16, 1, 0.3, 1] }}>
                <ProductArt project={item} images={study.images} />
                <div className="project-copy">
                  <p className="project-period">{item.date}</p>
                  <div className="project-identity">
                    <Image src={item.logo} alt="" width={56} height={56} />
                    <h3>{study.projectName}</h3>
                  </div>
                  <p className="project-role">{item.role}</p>
                  <p className="project-summary">{item.summary}</p>
                  <FeaturedTools slug={item.slug} />
                  <div className="project-actions">
                    <button className="project-open" type="button" id={`experience-${item.slug}-trigger`}
                      aria-haspopup="dialog" aria-label={`${content.cta} · ${study.projectName}`}
                      onClick={() => onOpen(item.slug)}>
                      {content.cta}<ArrowRight size={19} aria-hidden />
                    </button>
                    <ProjectLinks project={item} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
