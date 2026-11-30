"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
  type Variants,
} from "framer-motion";
import CanvasNCA from "./components/CanvasNCA";

// ---- Categories & Theme Accents ---------------------------------------------
type Category = "education" | "experience" | "projects" | "leadership";

const CATEGORY_ORDER: Category[] = [
  "education",
  "experience",
  "projects",
  "leadership",
];

const CATEGORIES: Record<
  Category,
  {
    label: string;
    cmd: string;
    hex: string;
    text: string;
    border: string;
    dot: string;
  }
> = {
  education: {
    label: "Education",
    cmd: "cd education",
    hex: "#22d3ee",
    text: "text-cyan-300",
    border: "border-cyan-400/40",
    dot: "bg-cyan-300",
  },
  experience: {
    label: "Experience",
    cmd: "cd experience",
    hex: "#f59e0b",
    text: "text-amber-300",
    border: "border-amber-400/40",
    dot: "bg-amber-300",
  },
  projects: {
    label: "Projects",
    cmd: "cd projects",
    hex: "#a78bfa",
    text: "text-violet-300",
    border: "border-violet-400/40",
    dot: "bg-violet-300",
  },
  leadership: {
    label: "Leadership",
    cmd: "cd leadership",
    hex: "#34d399",
    text: "text-emerald-300",
    border: "border-emerald-400/40",
    dot: "bg-emerald-300",
  },
};

// ---- Content ----------------------------------------------------------------
type Side = "left" | "right" | "center";

type NodeData = {
  id: string;
  category: Category;
  side: Side;
  kicker: string;
  title: string;
  subtitle?: string;
  body: string;
  tags: string[];
  hint?: string;
  githubUrl?: string;
  liveUrl?: string;
};

const NODES: NodeData[] = [
  {
    id: "education-bsc",
    category: "education",
    side: "left",
    kicker: "EDUCATION",
    title: "Bachelor of Computer Applications",
    subtitle: "S.S Jain Subodh PG College, Jaipur | 2022 – 2025",
    body: "Scored 86% while mastering core computer science fundamentals—algorithmic complexity, OOP, and low-level systems logic that underpin modern ML architectures.",
    tags: ["C++", "CS Fundamentals"],
  },
  {
    id: "education-mca",
    category: "education",
    side: "right",
    kicker: "POSTGRADUATE",
    title: "Master of Computer Applications",
    subtitle: "Savitribai Phule Pune University (SPPU) | Expected 2027",
    body: "Advancing graduate expertise in artificial intelligence, machine learning, neural architectures, and intelligent software systems.",
    tags: ["AI / ML", "Neural Architectures", "Deep Learning"],
  },
  {
    id: "experience",
    category: "experience",
    side: "left",
    kicker: "EXPERIENCE",
    title: "Junior Penetration Tester",
    subtitle: "ASD Cyber Security | Mar 2024 – Apr 2024",
    body: "Executed end-to-end VAPT across networks and web applications using Nmap, Nessus, and Wireshark. Simulated adversarial attacks with Metasploit and BurpSuite on Kali Linux to uncover vulnerabilities and architect remediation strategies.",
    tags: ["VAPT", "BurpSuite", "Metasploit", "Wireshark", "Nmap", "Nessus"],
    hint: "Drag cursor across the background to simulate network damage.",
  },
  {
    id: "placemate",
    category: "projects",
    side: "right",
    kicker: "ONGOING • MULTI-AGENT WEB PLATFORM",
    title: "PlaceMate: Multi-Agent Web platform",
    body: "Architecting an AI-powered campus recruitment platform featuring automated resume ATS scoring, pgvector-backed RAG search, and an AI skill-upskilling tutor agent. Built with role-based student and placement cell dashboards powered by multi-agent workflows.",
    tags: ["Next.js", "TypeScript", "Supabase (pgvector)", "Google ADK", "CrewAI"],
    githubUrl: "https://github.com/CODEFORBLIND/placemate",
  },
  {
    id: "rag-scanner",
    category: "projects",
    side: "left",
    kicker: "AI / ML PROJECT • LLM EVALUATION",
    title: "RAG Hallucination Scanner",
    body: "Engineered an automated evaluation pipeline to detect and mitigate hallucinations in RAG systems. Built custom mathematical verification logic using NumPy, NLTK, and Sentence-Transformers to score output faithfulness against source contexts.",
    tags: ["Python", "NumPy", "Sentence-Transformers", "NLTK", "RAG"],
    githubUrl: "https://github.com/CODEFORBLIND/hallucination-scanner",
  },
  {
    id: "career-pipeline",
    category: "projects",
    side: "right",
    kicker: "AGENTIC AI PROJECT • MULTI-AGENT SYSTEMS",
    title: "Intelligent Career Automation System",
    body: "Architected an end-to-end multi-agent pipeline using Python and CrewAI to automate role-matching and dynamically generate ATS-optimized HTML/Markdown resumes and tailored cover letters. Engineered custom webhook triggers, automated email outreach, and centralized CSV status tracking.",
    tags: ["CrewAI", "Python", "Agentic AI", "Webhooks", "Automation"],
    githubUrl: "https://github.com/CODEFORBLIND/Job_AI_automation",
  },
  {
    id: "tokenizer",
    category: "projects",
    side: "left",
    kicker: "NLP INFRASTRUCTURE • FROM SCRATCH",
    title: "BPE Tokenizer from Scratch",
    body: "Engineered a Byte-Pair Encoding (BPE) tokenization algorithm from scratch in Python, building core text encoding and decoding pipelines for Large Language Models. Trained custom tokenizer vocabularies to optimize subword compression and NLP data preprocessing.",
    tags: ["Python", "BPE", "LLM Preprocessing", "NLP"],
    githubUrl: "https://github.com/CODEFORBLIND/Tokenizer",
  },
  {
    id: "micrograd",
    category: "projects",
    side: "right",
    kicker: "DEEP LEARNING ENGINE • FROM SCRATCH",
    title: "Micrograd: Autograd & Neural Net Engine",
    body: "Implemented a scalar-valued automatic differentiation engine and neural network library from scratch in Python. Built dynamic computation graphs (DAGs) with reverse-mode backpropagation and multi-layer perceptron (MLP) training loops without high-level ML frameworks.",
    tags: ["Python", "Backpropagation", "Neural Networks"],
    githubUrl: "https://github.com/CODEFORBLIND/Micrograd",
  },
  {
    id: "leadership",
    category: "leadership",
    side: "left",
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
  nodes: NODES.filter((node) => node.category === category),
}));

// ---- Animation variants -----------------------------------------------------
const cardVariants: Record<Side, Variants> = {
  left: {
    hidden: { opacity: 0, x: -90 },
    show: { opacity: 1, x: 0 },
  },
  right: {
    hidden: { opacity: 0, x: 90 },
    show: { opacity: 1, x: 0 },
  },
  center: {
    hidden: { opacity: 0, y: 60, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1 },
  },
};

const rowAlign: Record<Side, string> = {
  left: "md:justify-start",
  right: "md:justify-end",
  center: "md:justify-center",
};

const cardWidth: Record<Side, string> = {
  left: "md:w-[calc(50%-3rem)]",
  right: "md:w-[calc(50%-3rem)]",
  center: "md:w-[min(34rem,100%)]",
};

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

// ---- Section Navigation & Dividers ------------------------------------------
function SectionDivider({ category, index }: { category: Category; index: number }) {
  const c = CATEGORIES[category];
  const cmd = `~/chelsi $ ${c.cmd}`;

  return (
    <div className="relative flex flex-col items-center pt-4">
      {/* Hollow Gate Ring on the Spine */}
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className={`z-10 grid h-6 w-6 place-items-center rounded-full border-2 bg-[#05070d] ${c.border}`}
        style={{ borderColor: c.hex, boxShadow: `0 0 18px ${c.hex}66` }}
        aria-hidden
      >
        <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      </motion.span>

      {/* Terminal Directory Command Pill (masks the spine behind it) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="z-10 mt-4 flex items-center gap-3 rounded-lg border border-white/10 bg-[#05070d]/90 px-4 py-2 shadow-[0_0_24px_rgba(5,7,13,0.95)] backdrop-blur-md"
      >
        <span className="font-mono text-[11px] text-slate-500">0{index + 1}</span>
        <span className={`font-mono text-xs sm:text-sm ${c.text}`}>
          {cmd.split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 + i * 0.025, duration: 0.01 }}
            >
              {ch}
            </motion.span>
          ))}
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-current"
          />
        </span>
      </motion.div>
    </div>
  );
}

function StickySectionRail({ activeCategory }: { activeCategory: Category | null }) {
  if (!activeCategory) return null;

  const idx = CATEGORY_ORDER.indexOf(activeCategory);
  const c = CATEGORIES[activeCategory];

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.3 }}
      className="pointer-events-none fixed left-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex"
      aria-hidden
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      <p
        className={`font-mono text-[11px] uppercase tracking-[0.4em] [writing-mode:vertical-rl] rotate-180 transition-colors duration-300 ${c.text}`}
      >
        0{idx + 1} / {c.label}
      </p>
    </motion.div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-cyan-500/30 bg-cyan-400/10 px-2.5 py-1 font-mono text-[11px] tracking-wide text-cyan-200">
      {children}
    </span>
  );
}

// ---- Interactive Card Micro-Demos -------------------------------------------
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
    const maxFrames = 14;
    const interval = setInterval(() => {
      frame += 1;
      setTick(frame);
      if (frame >= maxFrames) clearInterval(interval);
    }, 28);

    return () => clearInterval(interval);
  }, [active]);

  const scramble = (target: string, progress: number) => {
    if (progress <= 0) return target;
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
    <div className="mt-4 rounded-xl border border-amber-400/25 bg-[#05070d]/80 p-3.5 font-mono text-[11px]">
      <div className="mb-2.5 flex items-center justify-between border-b border-amber-400/15 pb-2">
        <span className="flex items-center gap-2 uppercase tracking-[0.2em] text-amber-300/90">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              active ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400 animate-pulse"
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
                active ? "text-amber-200" : "text-amber-400/35 select-none"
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
    <div className="mt-4 rounded-xl border border-violet-400/25 bg-[#05070d]/80 p-3.5 font-mono text-[11px]">
      <div className="mb-2.5 flex items-center justify-between border-b border-violet-400/15 pb-2">
        <span className="uppercase tracking-[0.2em] text-violet-300/90">
          {active ? "BPE_SUBWORDS // 6 TOKENS" : "BPE_ENCODER // READY"}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500">
          {active ? "VOCAB_50K" : "HOVER_TO_TOKENIZE"}
        </span>
      </div>

      {!active ? (
        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-slate-300">
          <span>&quot;BPE Tokenizer from Scratch&quot;</span>
          <span className="text-[10px] text-violet-400/70">26 chars</span>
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
                className="flex flex-col items-center rounded-md border border-violet-400/40 bg-violet-500/15 px-2 py-1"
              >
                <span className="text-xs text-violet-100">
                  {tok.leadingSpace && <span className="text-violet-400/70">·</span>}
                  {tok.text}
                </span>
                <span className="mt-0.5 text-[9px] text-violet-300/75">{tok.id}</span>
              </motion.div>
            ))}
          </div>

          <div className="text-[10px] text-slate-400">
            tensor: <span className="text-violet-300">[33, 11401, 9857, 7509, 505, 44517]</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ---- Node Card --------------------------------------------------------------
function NodeCard({ node }: { node: NodeData }) {
  const c = CATEGORIES[node.category];
  const cardRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start center", "end center"],
  });

  const activeState = useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0]);

  const cardOpacity = useTransform(activeState, [0, 1], [0.5, 1]);
  const cardScale = useTransform(activeState, [0, 1], [0.95, 1]);
  const borderColor = useTransform(
    activeState,
    [0, 1],
    ["rgba(8, 145, 178, 0.3)", "rgba(34, 211, 238, 0.7)"]
  );
  const glow = useTransform(
    activeState,
    [0, 1],
    ["0px 0px 0px rgba(34, 211, 238, 0)", "0px 0px 40px -10px rgba(34, 211, 238, 0.35)"]
  );

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const hasInteractiveDemo = node.id === "experience" || node.id === "tokenizer";

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div className="relative flex w-full px-4 md:px-0">
      <div className={`flex w-full ${rowAlign[node.side]}`}>
        <motion.article
          ref={cardRef}
          variants={cardVariants[node.side]}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => {
            if (hasInteractiveDemo) setIsHovered((prev) => !prev);
          }}
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            borderColor,
            boxShadow: glow,
          }}
          className={`relative w-full ${cardWidth[node.side]} ${
            hasInteractiveDemo ? "cursor-pointer" : ""
          } overflow-hidden rounded-2xl border bg-black/40 p-6 backdrop-blur-md transition-colors`}
        >
          {/* Cursor Spotlight Overlay */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300"
            animate={{ opacity: isHovered ? 1 : 0 }}
            style={{
              background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(34, 211, 238, 0.1), transparent 40%)`,
            }}
          />

          <div className="relative z-10">
            <p className={`font-mono text-[11px] uppercase tracking-[0.25em] ${c.text}`}>
              {node.kicker}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white md:text-2xl">
              {node.title}
            </h2>
            {node.subtitle && (
              <p className="mt-1 text-sm font-medium text-cyan-300">
                {node.subtitle}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {node.body}
            </p>

            {/* Interactive Micro-Demos */}
            {node.id === "experience" && <PentestDecryptPreview active={isHovered} />}
            {node.id === "tokenizer" && <TokenizerPreview active={isHovered} />}

            <div className="mt-4 flex flex-wrap gap-2">
              {node.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>

            {(node.githubUrl || node.liveUrl) && (
              <div className="mt-6 flex flex-wrap gap-4 border-t border-cyan-900/30 pt-4">
                {node.githubUrl && (
                  <a
                    href={node.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 font-mono text-xs text-cyan-400 transition-colors hover:text-cyan-200"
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
                    className="flex items-center gap-1.5 font-mono text-xs text-cyan-400 transition-colors hover:text-cyan-200"
                  >
                    <ExternalLinkIcon /> Live Demo
                  </a>
                )}
              </div>
            )}

            {node.hint && (
              <p className="mt-4 border-t border-cyan-900/30 pt-3 font-mono text-[11px] text-cyan-300/70">
                {node.hint}
              </p>
            )}
          </div>
        </motion.article>
      </div>

      {/* Category-tinted junction dot on the spine */}
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        style={{ boxShadow: `0 0 14px 3px ${c.hex}99` }}
        className={`absolute left-1/2 top-8 hidden h-3 w-3 -translate-x-1/2 rounded-full ${c.dot} md:block`}
        aria-hidden
      />
      {node.side !== "center" && (
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          style={{ originX: node.side === "right" ? 0 : 1 }}
          className={`absolute top-[2.4rem] hidden h-px w-12 bg-gradient-to-r from-cyan-400/70 to-cyan-400/10 md:block ${
            node.side === "right" ? "left-1/2" : "right-1/2 rotate-180"
          }`}
          aria-hidden
        />
      )}
    </div>
  );
}

// ---- Terminal Contact Node --------------------------------------------------
function ContactNode() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("chelsimanishjain@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative flex w-full justify-center px-4 md:px-0">
      <motion.article
        variants={cardVariants.center}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-black/50 p-8 text-center shadow-[0_0_50px_-10px_rgba(34,211,238,0.25)] backdrop-blur-md"
      >
        <h2 className="mb-2 text-2xl font-bold text-white">Establish Connection</h2>
        <p className="mb-10 font-mono text-sm text-cyan-200/80">
          Available to architect scalable AI solutions, multi-agent workflows, and robust software systems.
        </p>

        <div className="mx-auto flex w-full flex-col items-center gap-10 font-mono">
          {/* INFO SECTION */}
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm tracking-[0.25em] text-cyan-600/80 lowercase">info</span>
            <div className="flex flex-col items-center gap-4 text-base tracking-[0.2em] text-cyan-100">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleCopyEmail();
                }}
                className="relative flex justify-center uppercase transition-colors duration-300 hover:text-cyan-400"
              >
                <span className={copied ? "opacity-0" : "opacity-100 transition-opacity"}>EMAIL</span>
                {copied && (
                  <span className="absolute text-cyan-400">COPIED!</span>
                )}
              </button>
              <a
                href="/Resume_new_final.pdf"
                download
                className="uppercase transition-colors duration-300 hover:text-cyan-400"
              >
                RESUME
              </a>
            </div>
          </div>

          {/* SOCIALS SECTION */}
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm tracking-[0.25em] text-cyan-600/80 lowercase">socials</span>
            <div className="flex flex-col items-center gap-4 text-base tracking-[0.2em] text-cyan-100">
              <a
                href="https://www.linkedin.com/in/chelsi-jain-978211321"
                target="_blank"
                rel="noopener noreferrer"
                className="uppercase transition-colors duration-300 hover:text-cyan-400"
              >
                LINKEDIN
              </a>
              <a
                href="https://github.com/CODEFORBLIND"
                target="_blank"
                rel="noopener noreferrer"
                className="uppercase transition-colors duration-300 hover:text-cyan-400"
              >
                GITHUB
              </a>
            </div>
          </div>
        </div>
      </motion.article>

      {/* Junction dot for the final node */}
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="absolute left-1/2 top-0 hidden h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_14px_3px_rgba(34,211,238,0.6)] md:block"
        aria-hidden
      />
    </div>
  );
}

const TITLES = [
  "AI/ML ENGINEER",
  "AGENTIC WORKFLOWS",
];

function TypewriterSubtitle() {
  const [text, setText] = useState("");
  const [titleIndex, setTitleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentTitle = TITLES[titleIndex];
    const typeSpeed = isDeleting ? 40 : 120;

    const delay =
      text === currentTitle && !isDeleting
        ? 2500
        : text === "" && isDeleting
        ? 400
        : typeSpeed;

    const timeout = setTimeout(() => {
      if (!isDeleting && text === currentTitle) {
        setIsDeleting(true);
      } else if (isDeleting && text === "") {
        setIsDeleting(false);
        setTitleIndex((prev) => (prev + 1) % TITLES.length);
      } else {
        setText(currentTitle.substring(0, text.length + (isDeleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [text, isDeleting, titleIndex]);

  return (
    <div className="mt-4 flex min-h-[1.5rem] items-center justify-center font-mono text-sm uppercase tracking-[0.3em] text-cyan-200/80 sm:text-base">
      <span>{text}</span>
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
        className="ml-2 inline-block h-4 w-2 bg-cyan-400"
      />
    </div>
  );
}

function DataDust() {
  const [particles, setParticles] = useState<
    Array<{
      id: number;
      left: string;
      top: string;
      delay: number;
      duration: number;
      opacity: number;
    }>
  >([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: 40 }).map(() => ({
        id: Math.random(),
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: Math.random() * 0.5,
        duration: 4 + Math.random() * 8,
        opacity: 0.1 + Math.random() * 0.4,
      }))
    );
  }, []);

  if (particles.length === 0) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: 0, opacity: 0 }}
          animate={{
            y: [0, -40, 0],
            opacity: [0, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
          className="absolute h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
          style={{ left: p.left, top: p.top }}
        />
      ))}
    </div>
  );
}

// ---- The Boot Loader Component ----------------------------------------------
function BootLoader() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 600);
    const t2 = setTimeout(() => setStep(2), 1200);
    const t3 = setTimeout(() => setStep(3), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070d]"
    >
      {/* 1. The Seeding Pixel */}
      <div className="relative flex h-32 w-32 items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="h-1.5 w-1.5 bg-cyan-400 shadow-[0_0_15px_3px_rgba(34,211,238,0.8)]"
        />

        {/* Tiny neural sprouts when initialization finishes */}
        {step >= 3 && (
          <>
            <motion.div initial={{ height: 0 }} animate={{ height: 24 }} className="absolute bottom-1/2 mb-2 w-px bg-cyan-500/60" />
            <motion.div initial={{ height: 0 }} animate={{ height: 24 }} className="absolute top-1/2 mt-2 w-px bg-cyan-500/60" />
            <motion.div initial={{ width: 0 }} animate={{ width: 24 }} className="absolute right-1/2 mr-2 h-px bg-cyan-500/60" />
            <motion.div initial={{ width: 0 }} animate={{ width: 24 }} className="absolute left-1/2 ml-2 h-px bg-cyan-500/60" />
          </>
        )}
      </div>

      {/* 2. Terminal Boot Log */}
      <div className="mt-8 flex h-24 w-72 flex-col font-mono text-[10px] text-cyan-500/70 uppercase tracking-widest">
        {step >= 1 && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            &gt; initializing ONNX WASM runtime... [OK]
          </motion.span>
        )}
        {step >= 2 && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            &gt; fetching neural weights... [OK]
          </motion.span>
        )}
        {step >= 3 && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            &gt; seeding root matrix (32, 12)... <span className="animate-pulse text-cyan-300">_</span>
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}

// ---- Page -------------------------------------------------------------------
export default function Page() {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 320], [1, 0]);
  const heroY = useTransform(scrollY, [0, 320], [0, -140]);
  const heroScale = useTransform(scrollY, [0, 320], [1, 0.96]);
  const hintOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  const timelineRef = useRef<HTMLElement>(null);
  const sectionRefs = useRef<Partial<Record<Category, HTMLDivElement | null>>>({});
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 60%"],
  });
  const spine = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  // Track which category section is currently crossing the viewport center
  useEffect(() => {
    const updateActiveCategory = () => {
      const timeline = timelineRef.current;
      if (!timeline) return;

      const timelineRect = timeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.55;

      // Hide rail while in the Hero section or past the timeline
      if (timelineRect.top > triggerY || timelineRect.bottom < window.innerHeight * 0.25) {
        setActiveCategory(null);
        return;
      }

      let current: Category = CATEGORY_ORDER[0];
      for (const cat of CATEGORY_ORDER) {
        const el = sectionRefs.current[cat];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = cat;
        }
      }
      setActiveCategory(current);
    };

    updateActiveCategory();
    window.addEventListener("scroll", updateActiveCategory, { passive: true });
    window.addEventListener("resize", updateActiveCategory);
    return () => {
      window.removeEventListener("scroll", updateActiveCategory);
      window.removeEventListener("resize", updateActiveCategory);
    };
  }, []);

  // ---- Loader State Management ----
  const [modelReady, setModelReady] = useState(false);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [forceUnlock, setForceUnlock] = useState(false);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  useEffect(() => {
    const minTimer = setTimeout(() => setMinTimePassed(true), 2500);
    const fallbackTimer = setTimeout(() => setForceUnlock(true), 5000);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const isLoading = (!modelReady || !minTimePassed) && !forceUnlock;

  // Lock the scrollbar while loading
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLoading]);

  return (
    <>
      <AnimatePresence>{isLoading && <BootLoader />}</AnimatePresence>

      <CanvasNCA onReady={handleModelReady} />

      <AnimatePresence>
        {activeCategory && <StickySectionRail activeCategory={activeCategory} />}
      </AnimatePresence>

      <main className="relative z-10 text-slate-200">
        <DataDust />

        {/* ---- Section 1: The Root ---- */}
        <section className="relative flex h-screen items-center justify-center px-6 overflow-hidden">
          <motion.div
            style={{ opacity: heroOpacity }}
            className="pointer-events-none absolute inset-6 z-20 hidden font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-500/50 md:block"
          >
            <div className="absolute left-0 top-0 flex flex-col gap-1">
              <span>SYS.INIT // v2.0.26</span>
              <span>AUTH: C.J.</span>
            </div>
            <div className="absolute right-0 top-0 flex items-center gap-2 text-right">
              <span>STATUS: ONLINE</span>
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            </div>
            <div className="absolute bottom-0 left-0">
              <span>LOC: 18.5204° N, 73.8567° E [PUNE]</span>
            </div>
            <div className="absolute bottom-0 right-0 text-right">
              <span className="animate-pulse">AWAITING_INPUT_</span>
            </div>
          </motion.div>

          <motion.div
            style={{ opacity: heroOpacity }}
            className="pointer-events-none absolute inset-0 z-0"
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgba(34, 211, 238, 0.07) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(34, 211, 238, 0.07) 1px, transparent 1px)
                `,
                backgroundSize: "32px 32px",
                maskImage: "radial-gradient(circle at center, black 10%, transparent 60%)",
                WebkitMaskImage: "radial-gradient(circle at center, black 10%, transparent 60%)",
              }}
              aria-hidden
            />
          </motion.div>

          <motion.div
            style={{ opacity: heroOpacity, y: heroY, scale: heroScale }}
            className="relative z-10 text-center"
          >
            <h1 className="bg-gradient-to-r from-cyan-200 via-cyan-400 to-teal-500 bg-clip-text pb-2 text-5xl font-bold tracking-tight text-transparent sm:text-7xl md:text-8xl">
              Chelsi Jain
            </h1>
            <TypewriterSubtitle />
          </motion.div>

          {/* Enhanced "Neural Link" Scroll Indicator */}
          <motion.div
            style={{ opacity: hintOpacity }}
            className="absolute bottom-8 flex flex-col items-center gap-3"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-400/60">
              Scroll to connect
            </span>

            <div className="flex flex-col items-center">
              <div className="flex h-8 w-5 justify-center rounded-full border border-cyan-500/40 p-1">
                <motion.div
                  animate={{ y: [0, 10, 0], opacity: [1, 0, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="h-1.5 w-1 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                />
              </div>
              <motion.div
                animate={{ height: ["0rem", "3rem", "0rem"], opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                className="mt-2 w-px bg-gradient-to-b from-cyan-400 to-transparent"
              />
            </div>
          </motion.div>
        </section>

        {/* ---- Section 2: The Neural Pathways ---- */}
        <section
          ref={timelineRef}
          className="relative mx-auto flex max-w-6xl flex-col gap-y-28 pb-[25vh] pt-[8vh] md:gap-y-36"
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-cyan-900/20 md:block"
            aria-hidden
          >
            <motion.div
              style={{ scaleY: spine }}
              className="h-full w-full origin-top bg-gradient-to-b from-cyan-300 via-cyan-500 to-transparent shadow-[0_0_12px_rgba(34,211,238,0.6)]"
            />
          </div>

          {GROUPED_NODES.map((group) => (
            <div
              key={group.category}
              ref={(el) => {
                sectionRefs.current[group.category] = el;
              }}
              className="flex flex-col gap-y-12 md:gap-y-16"
            >
              <SectionDivider category={group.category} index={group.index} />

              <div className="flex flex-col gap-y-24 md:gap-y-32">
                {group.nodes.map((node) => (
                  <NodeCard key={node.id} node={node} />
                ))}
              </div>
            </div>
          ))}

          <ContactNode />
        </section>
      </main>
    </>
  );
}
