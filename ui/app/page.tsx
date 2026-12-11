// app/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import DataVizBackground, { type SceneLayout } from "./components/DataVizBackground";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// ---- Categories (colors match the 3D shapes in DataVizBackground) -----------
type Category = "education" | "experience" | "projects" | "leadership";

const CATEGORY_ORDER: Category[] = ["education", "experience", "projects", "leadership"];

// Class strings must stay literal so Tailwind can detect them
const CATEGORIES: Record<
  Category,
  { label: string; cmd: string; hex: string; text: string; border: string; tag: string }
> = {
  education: {
    label: "Education",
    cmd: "cd education",
    hex: "#f59e0b",
    text: "text-amber-300",
    border: "border-amber-400/30",
    tag: "border-amber-500/30 bg-amber-400/10 text-amber-200",
  },
  experience: {
    label: "Experience",
    cmd: "cd experience",
    hex: "#a78bfa",
    text: "text-violet-300",
    border: "border-violet-400/30",
    tag: "border-violet-500/30 bg-violet-400/10 text-violet-200",
  },
  projects: {
    label: "Projects",
    cmd: "cd projects",
    hex: "#22d3ee",
    text: "text-cyan-300",
    border: "border-cyan-400/30",
    tag: "border-cyan-500/30 bg-cyan-400/10 text-cyan-200",
  },
  leadership: {
    label: "Leadership",
    cmd: "cd leadership",
    hex: "#34d399",
    text: "text-emerald-300",
    border: "border-emerald-400/30",
    tag: "border-emerald-500/30 bg-emerald-400/10 text-emerald-200",
  },
};

// ---- Content ----------------------------------------------------------------
type NodeData = {
  id: string;
  category: Category;
  kicker: string;
  title: string;
  subtitle?: string;
  body: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
};

const NODES: NodeData[] = [
  {
    id: "education-bsc",
    category: "education",
    kicker: "EDUCATION",
    title: "Bachelor of Computer Applications",
    subtitle: "S.S Jain Subodh PG College, Jaipur | 2022 – 2025",
    body: "Scored 86% while mastering core computer science fundamentals—algorithmic complexity, OOP, and low-level systems logic that underpin modern ML architectures.",
    tags: ["C++", "CS Fundamentals"],
  },
  {
    id: "education-mca",
    category: "education",
    kicker: "POSTGRADUATE",
    title: "Master of Computer Applications",
    subtitle: "Savitribai Phule Pune University (SPPU) | Expected 2027",
    body: "Advancing graduate expertise in artificial intelligence, machine learning, neural architectures, and intelligent software systems.",
    tags: ["AI / ML", "Neural Architectures", "Deep Learning"],
  },
  {
    id: "experience",
    category: "experience",
    kicker: "EXPERIENCE",
    title: "Junior Penetration Tester",
    subtitle: "ASD Cyber Security | Mar 2024 – Apr 2024",
    body: "Executed end-to-end VAPT across networks and web applications using Nmap, Nessus, and Wireshark. Simulated adversarial attacks with Metasploit and BurpSuite on Kali Linux to uncover vulnerabilities and architect remediation strategies.",
    tags: ["VAPT", "BurpSuite", "Metasploit", "Wireshark", "Nmap", "Nessus"],
  },
  {
    id: "placemate",
    category: "projects",
    kicker: "ONGOING • MULTI-AGENT WEB PLATFORM",
    title: "PlaceMate: Multi-Agent Web platform",
    body: "Architecting an AI-powered campus recruitment platform featuring automated resume ATS scoring, pgvector-backed RAG search, and an AI skill-upskilling tutor agent. Built with role-based student and placement cell dashboards powered by multi-agent workflows.",
    tags: ["Next.js", "TypeScript", "Supabase (pgvector)", "Google ADK", "CrewAI"],
    githubUrl: "https://github.com/CODEFORBLIND/placemate",
  },
  {
    id: "rag-scanner",
    category: "projects",
    kicker: "AI PROJECT • LLM EVALUATION",
    title: "RAG Hallucination Scanner",
    body: "Engineered an automated evaluation pipeline to detect and mitigate hallucinations in RAG systems. Built custom mathematical verification logic using NumPy, NLTK, and Sentence-Transformers to score output faithfulness against source contexts.",
    tags: ["Python", "NumPy", "Sentence-Transformers", "NLTK", "RAG"],
    githubUrl: "https://github.com/CODEFORBLIND/hallucination-scanner",
  },
  {
    id: "career-pipeline",
    category: "projects",
    kicker: "AGENTIC AI PROJECT • MULTI-AGENT SYSTEMS",
    title: "Intelligent Career Automation System",
    body: "Architected an end-to-end multi-agent pipeline using Python and CrewAI to automate role-matching and dynamically generate ATS-optimized HTML/Markdown resumes and tailored cover letters. Engineered custom webhook triggers, automated email outreach, and centralized CSV status tracking.",
    tags: ["CrewAI", "Python", "Agentic AI", "Webhooks", "Automation"],
    githubUrl: "https://github.com/CODEFORBLIND/Job_AI_automation",
  },
  {
    id: "tokenizer",
    category: "projects",
    kicker: "NLP INFRASTRUCTURE • FROM SCRATCH",
    title: "BPE Tokenizer from Scratch",
    body: "Engineered a Byte-Pair Encoding (BPE) tokenization algorithm from scratch in Python, building core text encoding and decoding pipelines for Large Language Models. Trained custom tokenizer vocabularies to optimize subword compression and NLP data preprocessing.",
    tags: ["Python", "BPE", "LLM Preprocessing", "NLP"],
    githubUrl: "https://github.com/CODEFORBLIND/Tokenizer",
  },
  {
    id: "micrograd",
    category: "projects",
    kicker: "DEEP LEARNING ENGINE • FROM SCRATCH",
    title: "Micrograd: Autograd & Neural Net Engine",
    body: "Implemented a scalar-valued automatic differentiation engine and neural network library from scratch in Python. Built dynamic computation graphs (DAGs) with reverse-mode backpropagation and multi-layer perceptron (MLP) training loops without high-level ML frameworks.",
    tags: ["Python", "Backpropagation", "Neural Networks"],
    githubUrl: "https://github.com/CODEFORBLIND/Micrograd",
  },
  {
    id: "leadership",
    category: "leadership",
    kicker: "LEADERSHIP & COMMUNITY",
    title: "Vice Chairperson",
    subtitle: "SPPU ACM Student Chapter",
    body: "Directed the chapter's inaugural event and collaborated with industry experts to organize technical workshops and academic keynotes.",
    tags: ["ACM Leadership", "Technical Workshops"],
  },
];

const GROUPED_NODES = CATEGORY_ORDER.map((category, index) => ({
  category,
  index,
  nodes: NODES.filter((n) => n.category === category),
}));

// ---- Icons ------------------------------------------------------------------
const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
);

// ---- Interactive demo: Pentest decrypt --------------------------------------
const PENTEST_FIELDS = [
  { label: "TARGET", masked: "█████████████████████", clear: "10.0.42.19/24 [SUBNET]" },
  { label: "VECTOR", masked: "██████████████████", clear: "SQLi + AUTH_BYPASS" },
  { label: "RESULT", masked: "██████████████████████", clear: "PATCHED // 0_EXPOSURE" },
];
const CIPHER_CHARS = "01#%&*X$@";

function PentestDecryptPreview({ active }: { active: boolean }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!active) {
      setTick(0);
      return;
    }
    let frame = 0;
    const interval = setInterval(() => {
      frame += 1;
      setTick(frame);
      if (frame >= 14) clearInterval(interval);
    }, 28);
    return () => clearInterval(interval);
  }, [active]);

  const scramble = (target: string, progress: number) => {
    const revealCount = Math.floor((progress / 14) * target.length);
    return target
      .split("")
      .map((ch, idx) => {
        if (ch === " ") return " ";
        if (idx < revealCount) return ch;
        return CIPHER_CHARS[(idx + progress) % CIPHER_CHARS.length];
      })
      .join("");
  };

  return (
    <div className="mt-4 rounded-xl border border-violet-400/25 bg-[#05070d]/80 p-3.5 font-mono text-[11px]">
      <div className="mb-2.5 flex items-center justify-between border-b border-violet-400/15 pb-2">
        <span className="flex items-center gap-2 uppercase tracking-[0.2em] text-violet-300/90">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              active ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "animate-pulse bg-violet-400"
            }`}
          />
          {active ? "REPORT_DECRYPTED" : "VAPT_LOG // [REDACTED]"}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500">
          {active ? "CLEAR" : "HOVER_TO_DECRYPT"}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {PENTEST_FIELDS.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <span className="text-slate-500">{row.label}:</span>
            <span
              className={`truncate transition-colors duration-200 ${
                active ? "text-violet-200" : "select-none text-violet-400/35"
              }`}
            >
              {active ? scramble(row.clear, tick) : row.masked}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Interactive demo: BPE tokenizer ----------------------------------------
const BPE_TOKENS = [
  { text: "B", id: 33, leadingSpace: false },
  { text: "PE", id: 11401, leadingSpace: false },
  { text: "Token", id: 9857, leadingSpace: true },
  { text: "izer", id: 7509, leadingSpace: false },
  { text: "from", id: 505, leadingSpace: true },
  { text: "Scratch", id: 44517, leadingSpace: true },
];

function TokenizerPreview({ active }: { active: boolean }) {
  return (
    <div className="mt-4 rounded-xl border border-cyan-400/25 bg-[#05070d]/80 p-3.5 font-mono text-[11px]">
      <div className="mb-2.5 flex items-center justify-between border-b border-cyan-400/15 pb-2">
        <span className="uppercase tracking-[0.2em] text-cyan-300/90">
          {active ? "BPE_SUBWORDS // 6 TOKENS" : "BPE_ENCODER // READY"}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500">
          {active ? "VOCAB_50K" : "HOVER_TO_TOKENIZE"}
        </span>
      </div>

      {!active ? (
        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-slate-300">
          <span>&quot;BPE Tokenizer from Scratch&quot;</span>
          <span className="text-[10px] text-cyan-400/70">26 chars</span>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-2.5"
        >
          <div className="flex flex-wrap gap-1.5">
            {BPE_TOKENS.map((tok, idx) => (
              <motion.div
                key={`${tok.id}-${idx}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.04, duration: 0.2 }}
                className="flex flex-col items-center rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2 py-1"
              >
                <span className="text-xs text-cyan-100">
                  {tok.leadingSpace && <span className="text-cyan-400/70">·</span>}
                  {tok.text}
                </span>
                <span className="mt-0.5 text-[9px] text-cyan-300/75">{tok.id}</span>
              </motion.div>
            ))}
          </div>
          <div className="text-[10px] text-slate-400">
            tensor: <span className="text-cyan-300">[33, 11401, 9857, 7509, 505, 44517]</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ---- Glass card -------------------------------------------------------------
function NodeCard({ node }: { node: NodeData }) {
  const c = CATEGORIES[node.category];
  const cardRef = useRef<HTMLElement>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const hasDemo = node.id === "experience" || node.id === "tokenizer";

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => hasDemo && setHovered((p) => !p)}
      style={{ boxShadow: hovered ? `0 0 40px -10px ${c.hex}66` : "none" }}
      className={`relative w-[320px] shrink-0 overflow-hidden rounded-2xl border bg-black/40 p-6 backdrop-blur-md transition-shadow duration-300 md:w-[420px] ${c.border} ${
        hasDemo ? "cursor-pointer" : ""
      }`}
    >
      {/* Cursor spotlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(500px circle at ${mouse.x}px ${mouse.y}px, ${c.hex}1a, transparent 40%)`,
        }}
      />

      <div className="relative z-10">
        <p className={`font-mono text-[11px] uppercase tracking-[0.25em] ${c.text}`}>{node.kicker}</p>
        <h2 className="mt-2 text-xl font-semibold text-white md:text-2xl">{node.title}</h2>
        {node.subtitle && <p className={`mt-1 text-sm font-medium ${c.text} opacity-80`}>{node.subtitle}</p>}
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{node.body}</p>

        {node.id === "experience" && <PentestDecryptPreview active={hovered} />}
        {node.id === "tokenizer" && <TokenizerPreview active={hovered} />}

        <div className="mt-4 flex flex-wrap gap-2">
          {node.tags.map((t) => (
            <span
              key={t}
              className={`rounded-full border px-2.5 py-1 font-mono text-[11px] tracking-wide ${c.tag}`}
            >
              {t}
            </span>
          ))}
        </div>

        {(node.githubUrl || node.liveUrl) && (
          <div className="mt-6 flex flex-wrap gap-4 border-t border-white/10 pt-4">
            {node.githubUrl && (
              <a
                href={node.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`flex items-center gap-1.5 font-mono text-xs transition-opacity hover:opacity-70 ${c.text}`}
              >
                <GitHubIcon /> Source Code
              </a>
            )}
            {node.liveUrl && (
              <a
                href={node.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`flex items-center gap-1.5 font-mono text-xs transition-opacity hover:opacity-70 ${c.text}`}
              >
                <ExternalLinkIcon /> Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

// ---- Terminal section header ------------------------------------------------
function SectionHeader({ category, index }: { category: Category; index: number }) {
  const c = CATEGORIES[category];
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.5 }}
      className="flex w-fit items-center gap-3 rounded-lg border border-white/10 bg-[#05070d]/80 px-4 py-2 backdrop-blur-md"
    >
      <span className="font-mono text-[11px] text-slate-500">0{index + 1}</span>
      <span className={`font-mono text-xs sm:text-sm ${c.text}`}>
        ~/chelsi $ {c.cmd}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-current"
        />
      </span>
    </motion.div>
  );
}

// ---- Hero typewriter --------------------------------------------------------
const TITLES = ["AI ENGINEER", "AGENTIC WORKFLOWS"];

function TypewriterSubtitle() {
  const [text, setText] = useState("");
  const [titleIndex, setTitleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = TITLES[titleIndex];
    const delay =
      text === current && !isDeleting ? 2500 : text === "" && isDeleting ? 400 : isDeleting ? 40 : 120;

    const timeout = setTimeout(() => {
      if (!isDeleting && text === current) {
        setIsDeleting(true);
      } else if (isDeleting && text === "") {
        setIsDeleting(false);
        setTitleIndex((p) => (p + 1) % TITLES.length);
      } else {
        setText(current.substring(0, text.length + (isDeleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [text, isDeleting, titleIndex]);

  return (
    <div className="mt-5 flex min-h-[1.5rem] items-center justify-center font-mono text-sm uppercase tracking-[0.3em] text-white/80 sm:text-base">
      <span style={{ textShadow: "0 0 18px rgba(255,255,255,0.35)" }}>{text}</span>
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
        className="ml-2 inline-block h-4 w-2 bg-white shadow-[0_0_10px_rgba(255,255,255,0.7)]"
      />
    </div>
  );
}
// ---- Contact ----------------------------------------------------------------
function ContactCard() {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText("chelsimanishjain@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const linkCls = "uppercase transition-colors duration-300 hover:text-pink-300";

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-lg rounded-2xl border border-pink-400/40 bg-black/60 p-8 text-center shadow-[0_0_50px_-10px_rgba(244,114,182,0.3)] backdrop-blur-md"
    >
      <h2 className="mb-2 text-2xl font-bold text-white">Establish Connection</h2>
      <p className="mb-10 font-mono text-sm text-pink-200/80">
        Available to architect scalable AI solutions, multi-agent workflows, and robust software systems.
      </p>

      <div className="mx-auto flex w-full flex-col items-center gap-10 font-mono">
        <div className="flex flex-col items-center gap-4">
          <span className="text-sm lowercase tracking-[0.25em] text-pink-400/70">info</span>
          <div className="flex flex-col items-center gap-4 text-base tracking-[0.2em] text-pink-100">
            <button onClick={copyEmail} className="relative flex justify-center uppercase transition-colors duration-300 hover:text-pink-300">
              <span className={copied ? "opacity-0" : "opacity-100"}>EMAIL</span>
              {copied && <span className="absolute text-pink-300">COPIED!</span>}
            </button>
            <a href="/Resume_new_final.pdf" download className={linkCls}>
              RESUME
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <span className="text-sm lowercase tracking-[0.25em] text-pink-400/70">socials</span>
          <div className="flex flex-col items-center gap-4 text-base tracking-[0.2em] text-pink-100">
            <a href="https://www.linkedin.com/in/chelsi-jain-978211321" target="_blank" rel="noopener noreferrer" className={linkCls}>
              LINKEDIN
            </a>
            <a href="https://github.com/CODEFORBLIND" target="_blank" rel="noopener noreferrer" className={linkCls}>
              GITHUB
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ---- Particle CJ logo (Monochrome Edition) ----------------------------------
const LOGO_STEP = 4.2; // dot spacing in viewBox units
// Subtle shifts in white/slate for the hover state instead of the rainbow palette
const LOGO_PALETTE = ["#ffffff", "#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1"]; 
const LOGO_STRAYS: Array<[number, number]> = [[95, 30], [3, 6], [93, 58], [2, 60]];

type LogoDot = { tx: number; ty: number; sx: number; sy: number; r: number; delay: number; dur: number };

// Deterministic PRNG: server and client produce identical dots (no hydration mismatch)
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (v: number) => Math.round(v * 100) / 100;

function sampleLine(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / LOGO_STEP));
  return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n] as [number, number]);
}

function sampleArc(cx: number, cy: number, r: number, a0: number, a1: number): [number, number][] {
  const n = Math.max(1, Math.round((Math.abs(a1 - a0) * r) / LOGO_STEP));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });
}

function buildLogoDots(): LogoDot[] {
  const raw = [
    ...sampleArc(30, 32, 24, -Math.PI / 4, (-7 * Math.PI) / 4), // C (opens to the right)
    ...sampleLine(76, 8, 76, 40), // J stem
    ...sampleArc(66, 40, 10, 0, Math.PI), // J hook
    ...sampleLine(68, 8, 84, 8), // J top bar
  ];
  // Drop near-duplicate points where strokes meet
  const pts: [number, number][] = [];
  for (const p of raw) {
    if (!pts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < LOGO_STEP * 0.6)) pts.push(p);
  }

  const rand = mulberry32(2026);
  return pts.map(([x, y], i) => ({
    tx: r2(x),
    ty: r2(y),
    sx: r2(x + (rand() - 0.5) * 110), // scattered start
    sy: r2(y + (rand() - 0.5) * 80),
    r: i % 6 === 0 ? 2.5 : 1.8,
    delay: r2(0.1 + (i / pts.length) * 0.7 + rand() * 0.2),
    dur: r2(0.9 + rand() * 0.6),
  }));
}

const LOGO_DOTS = buildLogoDots();

function ParticleLogo({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [run, setRun] = useState(0); 

  return (
    <button
      type="button"
      aria-label="Chelsi Jain, back to top"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setRun((r) => r + 1);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={`block ${className}`}
    >
      <svg
        viewBox="0 0 100 64"
        className="h-auto w-full overflow-visible drop-shadow-[0_0_12px_rgba(255,255,255,0.25)]"
        aria-hidden
      >
        {LOGO_DOTS.map((d, i) => (
          <motion.circle
            key={`${run}-${i}`}
            r={d.r}
            initial={reduce ? false : { cx: d.sx, cy: d.sy, opacity: 0 }}
            animate={{ cx: d.tx, cy: d.ty, opacity: 1 }}
            transition={{ duration: d.dur, delay: d.delay, ease: [0.22, 1, 0.36, 1] }}
            className="transition-[fill] duration-300"
            style={{ fill: hovered ? LOGO_PALETTE[i % 5] : i % 6 === 0 ? "#ffffff" : "rgba(255,255,255,0.6)" }}
          />
        ))}
        {/* Stray outlier dots in translucent white instead of pink */}
        {LOGO_STRAYS.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={1.3}
            fill="#ffffff"
            opacity={0.35}
            className="animate-pulse"
            style={{ animationDelay: `${i * 0.6}s` }}
          />
        ))}
      </svg>
    </button>
  );
}

// ---- Page -------------------------------------------------------------------
export default function Page() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const categoryRefs = useRef<Partial<Record<Category, HTMLElement | null>>>({});
  const [dims, setDims] = useState({ track: 0, vw: 0, vh: 0 });
  const [layout, setLayout] = useState<SceneLayout | undefined>(undefined);
  const lastLayoutKey = useRef("");

  // Measure the real track width AND where each section sits, so the scroll
  // length and the 3D shapes always match the actual content.
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setDims({ track: track.scrollWidth, vw, vh });

      // Convert each section's center into the scroll progress at which it
      // sits in the middle of the viewport.
      const len = Math.max(track.scrollWidth - vw, 1);
      const trackLeft = track.getBoundingClientRect().left; // transform cancels out below
      const progressAt = (el: HTMLElement | null | undefined) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const center = r.left - trackLeft + r.width / 2;
        return Math.min(1, Math.max(0, (center - vw / 2) / len));
      };

      const lensP = progressAt(lensRef.current);
      const contactP = progressAt(contactRef.current);
      const shapeP = [
        ...CATEGORY_ORDER.map((c) => progressAt(categoryRefs.current[c])),
        contactP,
      ];
      if (lensP === null || shapeP.some((v) => v === null)) return;

      const key = [lensP, ...(shapeP as number[])].map((v) => v.toFixed(3)).join(",");
      if (key === lastLayoutKey.current) return;
      lastLayoutKey.current = key;
      setLayout({ lensP, shapeP: shapeP as SceneLayout["shapeP"] });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const scrollLength = Math.max(dims.track - dims.vw, 0);

  // Progress through the sticky section: 0 at the start, 1 at the last screen
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollLength]);

  // Hero fade is tied to raw scroll distance, so it's independent of track width
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroY = useTransform(scrollY, [0, 300], [0, -60]);
  const hintOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  return (
    <>
      <DataVizBackground scrollYProgress={scrollYProgress} layout={layout} />

      <main className="relative z-10 text-slate-200">
        
        {/* The persistent Top-Left Logo */}
        <div className="fixed left-4 top-4 z-30 w-12 cursor-pointer md:left-6 md:top-6 md:w-16">
          <ParticleLogo />
        </div>

        {/* Tall container creates the vertical scroll distance */}
        <div
          ref={containerRef}
          style={{ height: dims.track ? scrollLength + dims.vh : "800vh" }}
          className="w-full"
        >
          <div className="sticky top-0 h-screen overflow-hidden">
            <motion.div ref={trackRef} style={{ x }} className="flex h-full w-max">
              {/* ---- Screen 1: Hero ---- */}
              <section className="relative flex h-screen w-screen shrink-0 items-center justify-center px-8">
                {/* Corner HUD: all white, two brightness levels */}
                <motion.div
                  style={{ opacity: heroOpacity }}
                  className="pointer-events-none absolute inset-6 hidden font-mono text-[10px] uppercase tracking-[0.3em] text-white/50 md:block"
                >
                  {/* Shifted left-0 to left-24 to make room for the ParticleLogo */}
                  <div className="absolute left-24 top-0 flex flex-col gap-1">
                    <span>SYS.INIT // v2.0.26</span>
                    <span className="text-white/30">AUTH: C.J.</span>
                  </div>
                  <div className="absolute right-0 top-0 flex items-center gap-2 text-right">
                    <span>STATUS: ONLINE</span>
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                  </div>
                  <div className="absolute bottom-0 left-0 text-white/30">
                    <span>LOC: 18.5204° N, 73.8567° E [PUNE]</span>
                  </div>
                  <div className="absolute bottom-0 right-0 text-right text-white/30">
                    <span className="animate-pulse">AWAITING_INPUT_</span>
                  </div>
                </motion.div>

                <motion.div style={{ opacity: heroOpacity, y: heroY }} className="relative z-10 text-center">
                  {/* Clean white ambient glow */}
                  <div className="drop-shadow-[0_0_24px_rgba(255,255,255,0.15)]">
                    <h1 className="pb-2 text-5xl font-bold tracking-tight text-white sm:text-7xl md:text-8xl">
                      Chelsi Jain
                    </h1>
                  </div>
                  <TypewriterSubtitle />
                </motion.div>
              </section>
              
              {/* ---- Screen 2: The Lens ---- */}
              <section
                ref={lensRef}
                className="flex h-screen w-screen shrink-0 items-center justify-center px-8"
              >
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ amount: 0.6 }}
                  transition={{ duration: 0.8 }}
                  className="max-w-lg text-center text-lg leading-relaxed text-slate-300 md:text-xl md:leading-relaxed"
                >
                I don't treat AI as a black box. I learn how things work underneath, so the systems I build hold up beyond the demo.
                </motion.p>
              </section>

              {/* ---- Category sections (Education → Experience → Projects → Leadership) ---- */}
              {GROUPED_NODES.map((group) => (
                <section
                  key={group.category}
                  ref={(el) => {
                    categoryRefs.current[group.category] = el;
                  }}
                  className="flex h-screen shrink-0 flex-col justify-center gap-6 px-[8vw]"
                >
                  <SectionHeader category={group.category} index={group.index} />
                  <div className="flex items-start gap-8">
                    {group.nodes.map((node) => (
                      <NodeCard key={node.id} node={node} />
                    ))}
                  </div>
                </section>
              ))}

              {/* ---- Final screen: Contact (starburst shape sits behind it) ---- */}
              <section
                ref={contactRef}
                className="flex h-screen w-screen shrink-0 items-center justify-center px-8"
              >
                <ContactCard />
              </section>
            </motion.div>
          </div>
        </div>
      </main>
    </>
  );
}
