// Typed content for the whole site. Sections map over these arrays — card markup
// is never repeated.

/**
 * Canonical origin, no trailing slash. Drives `metadataBase`, the sitemap and
 * robots.txt. Must stay in step with `public/CNAME` and the custom domain set
 * in the repo's Pages settings, or share previews resolve against the wrong
 * host.
 */
export const siteUrl = "https://zohaib.technology";

export type Profile = {
  name: string;
  githubUrl: string;
  linkedinUrl: string;
  /** Shown as the display line in the contact footer. */
  linkedinHandle: string;
  /** Omitted until a redacted `public/cv.pdf` exists — every CV link hides. */
  cvUrl?: string;
  /** Hero display lines, rendered in order inside their overflow masks. */
  heroLines: readonly [string, string, string];
  heroSentence: string;
  status: string;
  aboutLede: string;
  aboutBody: string;
  updated: string;
};

export const profile: Profile = {
  name: "Zohaib Ali",
  githubUrl: "https://github.com/azohb",
  linkedinUrl: "https://www.linkedin.com/in/zohaibali-w/",
  linkedinHandle: "linkedin.com/in/zohaibali-w",
  cvUrl: undefined,
  heroLines: ["Zohaib Ali", "Software", "Engineer"],
  heroSentence:
    "My journey through technology has been driven by a genuine enthusiasm for turning ideas into things people can actually use. I'm a software engineer at Kainos, working across full-stack TypeScript products and the cloud services sitting behind them.",
  status: "Engineering at Kainos",
  aboutLede:
    "A First Class Computer Science graduate who enjoys the whole build: the interface someone actually touches, and the infrastructure holding it up.",
  aboutBody: "",
  updated: "Updated August 2026",
};

/* -------------------------------------------------------------------------- */

/** Shared by the header nav and the >=1240px rail, so the list exists once. */
export type Section = {
  id: string;
  /** Zero-padded index shown in the sticky column and the rail. */
  index: string;
  /** Sticky column heading. */
  label: string;
  /** Header nav text — deliberately shorter than `label` in one case. */
  navLabel: string;
};

export const sections: readonly Section[] = [
  { id: "projects", index: "01", label: "Selected work", navLabel: "Projects" },
  { id: "experience", index: "02", label: "Experience", navLabel: "Work" },
  { id: "about", index: "03", label: "About", navLabel: "About" },
  { id: "contact", index: "04", label: "Contact", navLabel: "Contact" },
];

/* -------------------------------------------------------------------------- */

/**
 * Ticker strip under the hero. Deliberately a flat list of tools — no
 * proficiency percentages, no skill bars.
 */
export const stack: readonly string[] = [
  "TypeScript",
  "Java",
  "Python",
  "SQL",
  "React",
  "Next.js",
  "Tailwind",
  "PostgreSQL",
  "Supabase",
  "Vitest",
  "GitHub Actions",
  "Azure",
  "AWS",
  "Kafka",
];

/* -------------------------------------------------------------------------- */

export type SpecCell = {
  /** Uppercase mono label, e.g. "TYPE". */
  label: string;
  value: string;
  /** Numerals need tabular figures; prose does not. */
  tabular?: boolean;
};

/**
 * A screenshot or clip. Drop the files in `public/projects/` and reference them
 * from the project's `media` array; `width`/`height` are the intrinsic pixel
 * dimensions and only exist to reserve the right box before the file loads.
 */
export type ProjectMedia =
  | { kind: "image"; src: string; alt: string; width: number; height: number }
  | {
      kind: "video";
      src: string;
      /** Still frame used for the card cover and before playback starts. */
      poster: string;
      alt: string;
      width: number;
      height: number;
    };

export type Project = {
  id: string;
  index: string;
  title: string;
  summary: string;
  /** Disclosure body: what the project was, then how it was built. */
  detail: readonly string[];
  specs: readonly [SpecCell, SpecCell, SpecCell];
  stack: readonly string[];
  repoUrl?: string;
  demoUrl?: string;
  /**
   * Gallery shown in the project modal. The first entry doubles as the card
   * cover; leave it out and the card shows a "screenshot pending" frame
   * instead, with no modal to open.
   */
  media?: readonly ProjectMedia[];
  /** Unfilled slot: dashed spec/tag borders and secondary-colour values. */
  placeholder?: boolean;
};

export const projects: readonly Project[] = [
  {
    id: "communityclean",
    index: "01",
    title: "CommunityClean",
    summary:
      "Map-based platform for residents to report, coordinate and verify waste clean-ups when council collection breaks down.",
    detail: [
      "Birmingham's bin strikes left waste sitting on the street for weeks, and residents had no reliable way to say where it was or whether anyone had dealt with it. CommunityClean was my dissertation answer: a map where anyone can drop a report with a photo, a location and a severity rating, see what has already been logged nearby, and organise a clean-up around it. Reports move through a full lifecycle, from submitted to scheduled to cleaned and finally verified with photographic proof, with admin moderation sitting behind the whole thing.",
      "Access control lives in Postgres as Row-Level Security rather than in the application layer, with Zod validating at the edge. The cost is that the policy sits further from the code that reads it. The payoff is a report staying unreadable even when a query is wrong.",
    ],
    specs: [
      { label: "TYPE", value: "Dissertation · 2026", tabular: true },
      { label: "CORE", value: "Report lifecycle + RLS" },
      { label: "GRADE", value: "81%", tabular: true },
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "MapLibre",
      "Zod",
      "Vitest",
      "Vercel",
    ],
    media: [
      {
        kind: "image",
        src: "/projects/communityclean-landing.webp",
        alt: "CommunityClean landing page reading 'Turn waste reports into visible neighbourhood change', above a three-step report, coordinate and resolve flow.",
        width: 1600,
        height: 797,
      },
      {
        kind: "image",
        src: "/projects/communityclean-map.webp",
        alt: "Waste Reports map over Birmingham with an open report popup showing a photo, severity and volunteer count, beside a scrollable recent reports list.",
        width: 1591,
        height: 923,
      },
    ],
  },
  {
    id: "divergence",
    index: "02",
    title: "Divergence",
    summary:
      "Habit and mood dashboard that looks for the relationship between what you actually did and how the day actually felt.",
    detail: [
      "Most habit trackers stop at the tick of the task. Divergence records the day as well: you check off what you actually did, log a mood and a rating, and the dashboard puts the two next to each other, with streaks and completion over time set against the days you marked as good ones. The idea is to work out which habits are genuinely doing something for you rather than just collecting green squares.",
      "Next.js Server Components and Server Actions read and write Supabase Postgres directly, so there is no separate API tier to keep in sync. The trade is a data layer only as portable as the framework. Writes upsert on natural unique keys, so a retried submit cannot double-count a habit. Streak, date and completion maths sits in a pure, dependency-free module under Vitest, because an off-by-one there is invisible right up until someone loses an eleven-day run.",
    ],
    specs: [
      { label: "TYPE", value: "Personal · 2026", tabular: true },
      { label: "CORE", value: "Idempotent write path" },
      { label: "STATUS", value: "In progress" },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Supabase",
      "Vitest",
      "GitHub Actions",
    ],
    repoUrl: "https://github.com/Woound/Divergence",
    media: [
      {
        kind: "image",
        src: "/projects/divergence-dashboard.webp",
        alt: "Divergence dashboard showing an eleven-day streak, the day's habit checklist, mood and rating entry, and a completion-over-time chart above a consistency calendar.",
        width: 1371,
        height: 1226,
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */

export type ExperienceRow = {
  id: string;
  dates: string;
  role: string;
  /** Rendered after the role in secondary colour, prefixed with "·". */
  org?: string;
  description: string;
};

export const experience: readonly ExperienceRow[] = [
  {
    id: "trainee-software-engineer",
    dates: "Aug 2026 – present",
    role: "Trainee Software Engineer",
    org: "Kainos",
    description:
      "Back on a graduate offer after the placement year. Earned AWS Certified Cloud Practitioner during engineering training, ahead of client project allocation.",
  },
  {
    id: "placement-software-engineer",
    dates: "Jul 2024 – May 2025",
    role: "Placement Software Engineer",
    org: "Kainos",
    description:
      "Dived into the government's sparsely documented Darwin train feeds (Kafka over OpenWire and STOMP) into a React proof-of-concept for live arrivals and departures, and presented it to the transport leadership team. Also delivered Azure AI proof-of-concepts across Speech, Language, Logic Apps and Functions, including sole ownership of a VM-based pipeline wired to Blob Storage.",
  },
  {
    id: "online-retailer",
    dates: "Aug 2023 – Feb 2024",
    role: "Online Retailer",
    org: "Vinted",
    description:
      "Ran a storefront to £10,000 revenue at a 45% margin over twelve months, handling sourcing, dispatch, inventory and customer enquiries.",
  },
];
