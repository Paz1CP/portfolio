import Image from "next/image";
import { ArrowUpRight, BookOpen, BrainCircuit, CreditCard, Database, Globe, PanelsTopLeft, Rocket, Store } from "lucide-react";
import type { Dictionary, ExperienceDetail } from "@/app/i18n";

export type Project = Dictionary["experienceContent"]["items"][number];
export type ProjectLabels = Dictionary["caseStudySectionTitles"];

// Static renditions from scripts/experience-previews.mjs. The lightbox uses the original.
export function previewSrc(src: string) {
  return src.replace("/experience/", "/previews/").replace(/\.png$/, ".webp");
}

const tools: Record<string, string> = {
  TypeScript: "typescript", "Node.js": "nodejs", PostgreSQL: "postgresql",
  "Next.js": "nextjs", "Next.js 16": "nextjs", Docker: "docker", "Google Cloud": "googlecloud",
  Express: "express", React: "react", "React 19": "react", Flutter: "flutter",
  "Flutter Web": "flutter", Dart: "dart", Supabase: "supabase", Cloudflare: "cloudflare",
  "Cloudflare R2": "cloudflare", CSS3: "css3", Figma: "figma", Vercel: "vercel",
};

const capabilityTools: Record<string, string> = {
  "Drizzle ORM": "drizzle", Zod: "zod", Gemini: "googlegemini", MCP: "modelcontextprotocol",
  "Playwright MCP": "playwright", OpenRouter: "openrouter", MediaPipe: "mediapipe", "GitHub Actions": "githubactions",
  Trivy: "trivy", Workers: "cloudflareworkers", Paddle: "paddle", RevenueCat: "revenuecat",
  "Google Play Billing": "googleplay", "Huawei IAP": "huawei", Git: "git",
  Codemagic: "codemagic", "App Stores": "appstore", PostHog: "posthog",
};

const featured: Record<string, string[]> = {
  mirai: ["TypeScript", "Node.js", "PostgreSQL", "Google Cloud", "Docker"],
  "cookpilot-web": ["React", "Next.js", "TypeScript", "Supabase", "Vercel"],
  cookpilot: ["Flutter", "Dart", "Supabase", "PostgreSQL", "Cloudflare"],
  jobmatch: ["Next.js", "React", "Flutter Web", "Supabase", "PostgreSQL"],
  "4track-vistogps-pro": ["Flutter", "Dart", "Figma"],
};

export function Technology({ name }: { name: string }) {
  const icon = tools[name] ?? capabilityTools[name];
  return (
    <span className="project-tech">
      {icon && <Image src={`/images/stack/${icon}.svg`} data-icon={icon} alt="" width={21} height={21} />}
      {name}
    </span>
  );
}

export function FeaturedTools({ slug }: { slug: string }) {
  return <div className="project-tools">{featured[slug]?.map(name => <Technology key={name} name={name} />)}</div>;
}

const disciplines = [
  { label: "systems", icon: Database, items: ["Distributed Systems", "Concurrency", "Clean Architecture", "System Design", "Data Modeling", "Neon", "Drizzle ORM", "SQL", "PostgreSQL RPCs", "RPCs", "RLS", "Supabase Auth", "Edge Functions", "REST APIs", "WebSockets", "Real-Time Systems", "Offline Sync", "Local Persistence", "Cursor Pagination"] },
  { label: "intelligence", icon: BrainCircuit, items: ["Google ADK", "Vertex AI", "Playwright MCP", "CDP", "OpenRouter", "Structured Outputs", "MediaPipe", "AI Matching", "LLM APIs"] },
  { label: "interface", icon: PanelsTopLeft, items: ["UI/UX Design", "Design Systems", "Design Tokens", "Responsive Design", "GSAP", "ScrollTrigger", "Motion", "SVG", "CSS Modules", "App Router", "Server Components", "Client Components", "React Hooks", "Context API", "SSR", "Route Handlers", "Riverpod", "GPS Tracking", "Map Rendering", "Biometric Auth", "Push Notifications"] },
  { label: "delivery", icon: Rocket, items: ["Cloud Run", "CI/CD", "Codemagic", "Technical SEO", "JSON-LD", "i18n"] },
  { label: "commerce", icon: CreditCard, items: ["Paddle", "RevenueCat", "In-App Purchases", "Google Play Billing", "Huawei IAP", "PostHog"] },
] as const;

const aliases: Record<string, string> = {
  "Next.js": "Next.js 16", React: "React 19", Cloudflare: "Cloudflare R2",
  Playwright: "Playwright MCP", MCP: "Playwright MCP", "SQL RPCs": "PostgreSQL RPCs", Authentication: "Supabase Auth",
};

export function ProjectStack({ project, experience, labels }: {
  project: Project; experience: ExperienceDetail; labels: ProjectLabels;
}) {
  const stack = new Set([...experience.technicalHighlights, ...project.tags]);
  const names = [...stack].filter(name => !stack.has(aliases[name]));
  const technologies = names.filter(name => tools[name]);
  const groups = disciplines.map(({ label, icon, items }) => ({
    label, icon, items: items.filter(item => stack.has(item)),
  }));
  const grouped = new Set<string>(groups.flatMap(group => group.items));
  const remaining = names.filter(name => !tools[name] && !grouped.has(name));
  return (
    <>
      <h3>{labels.tools}</h3>
      <div className="case-tools">{technologies.map(name => <Technology key={name} name={name} />)}</div>
      <dl className="case-tech-list">
        {groups.map(({ label, icon: Icon, items }) => items.length > 0 && (
          <div key={label}>
            <dt><Icon size={18} aria-hidden />{labels[label]}</dt>
            <dd>{items.join(" · ")}</dd>
          </div>
        ))}
        {remaining.length > 0 && <div><dt>{labels.technicalHighlights}</dt><dd>{remaining.join(" · ")}</dd></div>}
      </dl>
    </>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  const links = [...project.links].sort((a, b) => Number(!!b.primary) - Number(!!a.primary));
  return (
    <div className="project-links">
      {links.map(({ href, label, primary }) => {
        const Icon = href.includes("play.google.com") ? Store : primary ? Globe : BookOpen;
        return (
          <a key={href} href={href} target="_blank" rel="noreferrer"
            className={`btn ${primary ? "btn-primary" : "btn-secondary"} focus-ring`}
            aria-label={label} title={label}>
            {label === "GitHub"
              ? <Image src="/github-outline.svg" alt="" width={19} height={19} />
              : <Icon size={18} aria-hidden />}
            {primary && <>{label}<ArrowUpRight size={15} aria-hidden /></>}
          </a>
        );
      })}
    </div>
  );
}

export function ProductArt({ project, images }: { project: Project; images: ExperienceDetail["images"] }) {
  const phones = project.slug === "cookpilot" ? [0, 1, 2] : project.slug === "4track-vistogps-pro" ? [2, 3] : null;
  return (
    <div className="project-art project-landscape">
      <div className="project-wave" />
      {phones ? (
        <div className="project-phones">
          {phones.map(index => (
            <Image key={index} src={previewSrc(images[index].src)} alt={images[index].alt} width={400} height={800} />
          ))}
        </div>
      ) : (
        <div className="project-window">
          <div className="project-chrome" aria-hidden><i /><i /><i /></div>
          <Image src={previewSrc(project.cover)} alt={project.coverAlt} width={1180} height={640} />
        </div>
      )}
    </div>
  );
}
