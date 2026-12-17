"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Pause, Play, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { ExperienceDetail } from "@/app/i18n";
import { ImageLightbox } from "./ImageLightbox";
import { previewSrc, ProjectLinks, ProjectStack, type Project, type ProjectLabels } from "./ProjectPresentation";

type StudyProps = { experience: ExperienceDetail; project: Project; labels: ProjectLabels };

function GalleryCarousel({ experience, project, labels }: StudyProps) {
  const images = [...experience.images].sort((a, b) => Number(b.src === project.cover) - Number(a.src === project.cover));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hover, setHover] = useState(false);
  const touchStart = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const current = images[index];
  const count = images.length;

  useEffect(() => {
    if (!playing || expanded || hover || reduce) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(value => (value + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, expanded, hover, playing, reduce]);

  useEffect(() => {
    const track = strip.current;
    const selected = track?.children[index] as HTMLElement | undefined;
    if (track && selected) {
      track.scrollTo({ left: selected.offsetLeft - (track.clientWidth - selected.offsetWidth) / 2,
        behavior: reduce ? "instant" : "smooth" });
    }
  }, [index, reduce]);

  function select(value: number) {
    setPlaying(false);
    setIndex((value + count) % count);
  }

  const Toggle = playing ? Pause : Play;
  return (
    <figure className="case-gallery" aria-label={labels.gallery}
      onKeyDown={event => {
        if (expanded || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        select(index + (event.key === "ArrowRight" ? 1 : -1));
      }}>
      <div className="case-screen project-landscape"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onTouchStart={event => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={event => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(delta) > 55) select(index + (delta > 0 ? -1 : 1));
        }}>
        <ImageLightbox {...current} closeLabel={labels.closeImage} open={expanded} onOpenChange={setExpanded}>
          <button type="button" className="case-enlarge" aria-label={`${labels.expand} · ${current.alt}`}>
            <Image key={current.src} src={previewSrc(current.src)} alt={current.alt} fill loading="eager" />
            <span><Maximize2 size={18} /></span>
          </button>
        </ImageLightbox>
      </div>
      <figcaption>
        <span className="case-count">{String(index + 1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
        <span aria-live={playing ? "off" : "polite"}>{current.alt}</span>
        <div className="case-controls">
          <button type="button" onClick={() => select(index - 1)} aria-label={labels.previousImage}><ArrowLeft size={18} /></button>
          {!reduce && <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? labels.pause : labels.resume}><Toggle size={14} /></button>}
          <button type="button" onClick={() => select(index + 1)} aria-label={labels.nextImage}><ArrowRight size={18} /></button>
        </div>
      </figcaption>
      <div className="case-filmstrip" ref={strip}>
        {images.map(({ src, alt }, i) => (
          <button key={src} type="button" aria-label={alt} aria-pressed={i === index}
            onClick={() => select(i)}>
            <Image src={previewSrc(src)} alt="" fill />
          </button>
        ))}
      </div>
    </figure>
  );
}

function Points({ items }: { items: string[] }) {
  return <ul className="case-points">{items.map(text => <li key={text}>{text}</li>)}</ul>;
}

function Topics({ topics }: { topics: ExperienceDetail["keyWork"] }) {
  if (!topics[0]?.title) return <Points items={topics.map(topic => topic.body)} />;
  return (
    <div className="case-topics">
      {topics.map(({ title, body }, i) => (
        <details key={title} open={i === 0}>
          <summary>{title}<Plus size={19} aria-hidden /></summary>
          <p>{body}</p>
        </details>
      ))}
    </div>
  );
}

function Engineering({ experience, labels }: StudyProps) {
  const { keyWork, architecture, engineeringDecisions, designSystemWork, productWorkflow, workflows } = experience;
  const flows = [...(productWorkflow ? [productWorkflow] : []), ...(workflows ?? [])];
  return (
    <>
      <h3>{labels.keyWork}</h3>
      <Topics topics={keyWork} />
      {architecture && (
        <>
          <h3>{labels.architecture}</h3>
          <p>{architecture.body}</p>
          <ImageLightbox src={architecture.src} alt={architecture.alt} closeLabel={labels.closeImage}>
            <button className="case-diagram" type="button" aria-label={`${labels.expand} · ${architecture.alt}`}>
              <Image src={architecture.src} alt={architecture.alt} width={1536} height={952} />
              {architecture.caption}<Maximize2 size={15} />
            </button>
          </ImageLightbox>
        </>
      )}
      {engineeringDecisions && <><h3>{labels.decisions}</h3><Topics topics={engineeringDecisions} /></>}
      {flows.map(flow => (
        <section key={flow.title}>
          <h3>{flow.title}</h3>
          {flow.description && <p>{flow.description}</p>}
          <ol className="case-steps">{flow.steps.map(step => <li key={step}>{step}</li>)}</ol>
        </section>
      ))}
      {designSystemWork && <><h3>{labels.designSystemWork}</h3><Points items={designSystemWork} /></>}
    </>
  );
}

const chapters = ["overview", "engineering", "stack"] as const;
function CaseStudyContent(props: StudyProps) {
  const { experience, project, labels } = props;
  const [chapter, setChapter] = useState<typeof chapters[number]>("overview");
  const id = useId();
  const reading = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);

  function showChapter(next: typeof chapters[number]) {
    setChapter(next);
    if (reader.current) reader.current.scrollTop = 0;
    const panel = reading.current;
    const layout = panel?.parentElement;
    if (panel && layout && panel.getBoundingClientRect().top < layout.getBoundingClientRect().top) {
      panel.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  return (
    <div className="case-layout">
      <div className="case-visual">
        <GalleryCarousel {...props} />
        <ProjectLinks project={project} />
      </div>
      <div className="case-reading" ref={reading}>
        <div className="case-tabs" role="tablist" aria-label={experience.projectName}>
          {chapters.map((name, i) => (
            <button key={name} id={id + name} type="button" role="tab"
              aria-selected={chapter === name} aria-controls={id} tabIndex={chapter === name ? 0 : -1}
              onClick={() => showChapter(name)}
              onKeyDown={event => {
                const count = chapters.length;
                const next = { ArrowLeft: (i + count - 1) % count, ArrowRight: (i + 1) % count, Home: 0, End: count - 1 }[event.key];
                if (next === undefined) return;
                event.preventDefault();
                showChapter(chapters[next]);
                document.getElementById(id + chapters[next])?.focus({ preventScroll: true });
              }}>
              {labels[name]}
            </button>
          ))}
        </div>
        <div className="case-reader" ref={reader} id={id} role="tabpanel" aria-labelledby={id + chapter} tabIndex={0}>
          <div className="case-page" key={chapter}>
            {chapter === "overview" && (
              <>
                <div className="case-mobile-meta">{experience.timeline} · {project.contextLabel}</div>
                <h2>{experience.title}</h2>
                <p>{experience.context}</p>
                {experience.businessProof && <><h3>{labels.results}</h3><p>{experience.businessProof}</p></>}
                <h3>{labels.ownership}</h3>
                <p>{experience.owned}</p>
                {experience.purpose && <><h3>{labels.approach}</h3><p>{experience.purpose}</p></>}
                {experience.currentState && <><h3>{labels.currentState}</h3><Points items={experience.currentState} /></>}
                <div className="case-topics case-contributions">
                  <details onToggle={({ currentTarget }) => {
                    if (currentTarget.open) currentTarget.scrollIntoView({ block: "nearest" });
                  }}>
                    <summary>{labels.contributions}<Plus size={19} aria-hidden /></summary>
                    <Points items={project.details} />
                  </details>
                </div>
              </>
            )}
            {chapter === "engineering" && <Engineering {...props} />}
            {chapter === "stack" && (
              <>
                <ProjectStack {...props} />
                {experience.evidenceLinks && (
                  <>
                    <h3>{labels.evidence}</h3>
                    {experience.evidenceLinks.map(({ href, label, description }) => (
                      <a className="case-source" href={href} key={href} target="_blank" rel="noreferrer">
                        <strong>{label}<ArrowUpRight size={17} /></strong>{description}
                      </a>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CaseStudyModal({ experience, project, sectionTitles, onClose }: {
  experience?: ExperienceDetail;
  project?: Project;
  sectionTitles: ProjectLabels;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={Boolean(experience && project)} onOpenChange={open => { if (!open) onClose(); }}>
      {experience && project && (
        <Dialog.Portal>
          <Dialog.Overlay className="case-modal__overlay" />
          <Dialog.Content asChild aria-describedby={undefined}
            onOpenAutoFocus={() => {
              const section = window.location.hash === "#hero" ? "hero" : "experience";
              const source = document.getElementById(`${section}-${project.slug}-trigger`);
              trigger.current = window.history.state?.portfolioExperience ? source : null;
            }}
            onCloseAutoFocus={event => {
              event.preventDefault();
              const headingId = window.location.hash === "#hero" ? "portfolio-hero-title" : "experience-title";
              (trigger.current ?? document.getElementById(headingId))?.focus({ preventScroll: true });
              if (!trigger.current && window.location.hash === "#experience") {
                document.getElementById("experience")?.scrollIntoView({ block: "start" });
              }
            }}>
            <motion.div className="case-modal" data-project={project.slug}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : .28 }}>
              <header className="case-header">
                <div className="case-brand">
                  <Image src={project.logo} alt="" width={46} height={46} />
                  <div>
                    <Dialog.Title>{experience.projectName}</Dialog.Title>
                    <p>{experience.role}</p>
                  </div>
                </div>
                <div className="case-meta">
                  <p>{experience.timeline}</p>
                  <span>{project.contextLabel}</span>
                </div>
                <Dialog.Close className="case-close" aria-label={sectionTitles.closeExperience}><X size={21} /></Dialog.Close>
              </header>
              <CaseStudyContent key={project.slug} experience={experience} project={project} labels={sectionTitles} />
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
