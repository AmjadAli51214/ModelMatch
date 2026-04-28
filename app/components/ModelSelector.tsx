"use client";

import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ProjectValue = "app" | "security" | "data" | "multilingual" | "visual" | "agent";
type ProjectLabel =
  | "Full-stack app"
  | "Web development"
  | "Security/Auth"
  | "Data/Research"
  | "Multilingual/Chatbot"
  | "Image/Visual"
  | "Automation/Agent";
type Budget = "free" | "low" | "medium" | "high";
type ResultTab = "top-models" | "free-tools" | "workflow" | "ask-ai";

type RecommendedModel = {
  _id: string;
  name: string;
  provider: string;
  useCases: string[];
  securityRating: "safe" | "caution" | "avoid";
  costTier: Budget;
  dataRetention: boolean;
  score?: number;
  note?: string;
};

type ToolItem = {
  name: string;
  limit: string;
  newBadge?: boolean;
  safe: boolean;
  credit: string;
};

type WorkflowGroup = {
  label: string;
  steps: string[];
};

type ProjectOption = {
  label: ProjectLabel;
  value: ProjectValue;
  feedback: string;
};

const projectOptions: ProjectOption[] = [
  { label: "Full-stack app", value: "app", feedback: "Agentic coding benchmark is your north star — GitHub Copilot + Next.js + MongoDB is the zero-cost power stack." },
  { label: "Web development", value: "app", feedback: "Figma → v0.dev → Copilot → Vercel: a fully automated zero-cost pipeline from design to deployed URL." },
  { label: "Security/Auth", value: "security", feedback: "Cybersecurity benchmark filters the best — pair with Snyk + OWASP ZAP + GitGuardian for bulletproof code." },
  { label: "Data/Research", value: "data", feedback: "Graduate-level reasoning benchmark wins here — Kaggle GPUs + Google Colab = research powerhouse for free." },
  { label: "Multilingual/Chatbot", value: "multilingual", feedback: "Multilingual MMLU benchmark is key — Ollama runs LLMs locally for free, no API cost ever." },
  { label: "Image/Visual", value: "visual", feedback: "Visual reasoning benchmark picks the winner — Gemini Vision + Cloudinary = 25GB free image pipeline." },
  { label: "Automation/Agent", value: "agent", feedback: "Terminal use benchmark matters — n8n self-hosted + GitHub Actions 2000 min/month = free automation engine." },
];

const budgetOptions: Array<{ label: string; value: Budget; feedback: string }> = [
  { label: "Free only", value: "free", feedback: "Smart move — MongoDB 512MB + Vercel + Gemini Flash 1M tokens/day covers 95% of projects at $0." },
  { label: "Low under $10/mo", value: "low", feedback: "Under $10/month unlocks paid model tiers — Claude API or GPT-4o mini for production-grade output." },
  { label: "Medium $10-50/mo", value: "medium", feedback: "Sweet spot — GPT-4o or Claude Sonnet full access, real-time performance, no rate limits." },
  { label: "High $50+/mo", value: "high", feedback: "Full power mode — GPT-4o, Claude Opus, Gemini 1.5 Pro all unlocked. Best benchmarks, fastest response." },
];

const studentOptions = [
  { label: "Yes", value: true, feedback: "Unlocked: $200 DigitalOcean + $100 Azure + JetBrains full IDE + Canva Pro + Sentry + more via GitHub Student Pack." },
  { label: "No", value: false, feedback: "Free tiers cover everything — MongoDB 512MB + Vercel 100GB + GitHub Actions 2000 min/month, all free forever." },
];

const sensitiveOptions = [
  { label: "Yes — filter unsafe", value: true, feedback: "Smart. Models that train on your inputs are now filtered out — your client data, credentials, and code stay private." },
  { label: "No — show all", value: false, feedback: "More options available — Gemini Flash and open models included, giving you the widest free tier selection." },
];

const PILL_BASE = "rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
const PILL_DEFAULT = "border-gray-300 bg-white text-gray-800 hover:border-gray-400 focus-visible:ring-gray-300";
const PILL_SELECTED = "border-[#7C3AED] bg-[#7C3AED] text-white hover:bg-[#6D28D9] focus-visible:ring-[#7C3AED]";

const resultTabs: Array<{ id: ResultTab; label: string }> = [
  { id: "top-models", label: "Top models" },
  { id: "free-tools", label: "Free tools" },
  { id: "workflow", label: "Workflow" },
  { id: "ask-ai", label: "Ask AI" },
];

const toolCatalog: Record<ProjectValue | "web", ToolItem[]> = {
  app: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Cursor IDE", limit: "AI editor, Free tier", newBadge: true, safe: false, credit: "Free tier" },
    { name: "DigitalOcean", limit: "$200 / 1yr", safe: true, credit: "Student Pack" },
    { name: "Azure", limit: "$100 / yr, no card", safe: true, credit: "Student Pack" },
    { name: "JetBrains IntelliJ/WebStorm", limit: "Full IDE", safe: true, credit: "Free Student Pack" },
    { name: "MongoDB Atlas", limit: "512MB, Free forever", safe: true, credit: "Safe free tier" },
    { name: "Supabase", limit: "500MB + 2GB, Free tier", newBadge: true, safe: true, credit: "Safe free tier" },
    { name: "Vercel", limit: "100GB/mo, Free", safe: true, credit: "Safe free tier" },
    { name: "Sentry", limit: "5K errors/mo", safe: true, credit: "Free Student Pack" },
    { name: "GitGuardian", limit: "Unlimited scanning", safe: true, credit: "Free individual" },
  ],
  web: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Figma Education", limit: "Unlimited projects", safe: true, credit: "Free Student" },
    { name: "Canva Pro", limit: "Full pro", safe: true, credit: "Free Student Pack" },
    { name: "v0.dev", limit: "Figma → React", safe: false, credit: "Free tier" },
    { name: "Anima", limit: "Figma → code, Free tier", newBadge: true, safe: false, credit: "Free tier" },
    { name: "JetBrains WebStorm", limit: "Full JS IDE", safe: true, credit: "Free Student Pack" },
    { name: "Vercel", limit: "100GB, Free", safe: true, credit: "Safe free tier" },
    { name: "Netlify", limit: "100GB, Free Starter", safe: true, credit: "Safe free tier" },
    { name: "Cloudflare Pages", limit: "Unlimited, Free forever", safe: true, credit: "Safe free tier" },
    { name: "Framer AI", limit: "Text → live site, Free tier", newBadge: true, safe: false, credit: "Free tier" },
  ],
  security: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Snyk", limit: "200 scans/mo", safe: true, credit: "Free" },
    { name: "SonarQube", limit: "Unlimited SAST", safe: true, credit: "Free community" },
    { name: "OWASP ZAP", limit: "Full scanner", safe: true, credit: "Free open-source" },
    { name: "GitGuardian", limit: "Unlimited", safe: true, credit: "Free individual" },
    { name: "Clerk", limit: "10K MAU", safe: true, credit: "Student enhanced" },
    { name: "Auth0", limit: "7500 MAU", safe: true, credit: "Free" },
    { name: "Azure", limit: "$100 / yr", safe: true, credit: "Student Pack" },
  ],
  data: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Kaggle", limit: "Datasets + GPU", safe: true, credit: "Free forever" },
    { name: "Google Colab", limit: "GPU limited hrs", safe: false, credit: "Free" },
    { name: "Deepnote", limit: "Unlimited projects", safe: true, credit: "Free Student Pack" },
    { name: "Tableau", limit: "1yr full license", safe: true, credit: "Free Student" },
    { name: "Metabase", limit: "Unlimited analytics", safe: true, credit: "Free open-source" },
    { name: "AWS Educate", limit: "$100 + courses", safe: true, credit: "Free Student" },
    { name: "MongoDB Atlas", limit: "512MB, Free", safe: true, credit: "Safe free tier" },
    { name: "Supabase", limit: "500MB, Free", newBadge: true, safe: true, credit: "Safe free tier" },
  ],
  multilingual: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Hugging Face", limit: "30K chars/mo", safe: false, credit: "Free" },
    { name: "Ollama", limit: "Unlimited local no API", safe: true, credit: "Free" },
    { name: "LM Studio", limit: "Local LLM GUI", newBadge: true, safe: true, credit: "Free" },
    { name: "Google Translate API", limit: "500K chars/mo", safe: false, credit: "Free" },
    { name: "Botpress", limit: "Chatbot builder", safe: false, credit: "Free" },
    { name: "Voiceflow", limit: "Agent builder", safe: false, credit: "Free" },
    { name: "Vercel", limit: "100GB, Free", safe: true, credit: "Safe free tier" },
  ],
  visual: [
    { name: "Figma Education", limit: "Unlimited", safe: true, credit: "Free Student" },
    { name: "Canva Pro", limit: "Full pro", safe: true, credit: "Free Student Pack" },
    { name: "Icons8 / Iconscout", limit: "Assets", safe: true, credit: "Student friendly" },
    { name: "Cloudinary", limit: "25GB + 25GB", safe: true, credit: "Free" },
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "Gemini Vision API", limit: "15 req/min", safe: false, credit: "Free" },
  ],
  agent: [
    { name: "GitHub Copilot Pro", limit: "Unlimited + agent", safe: true, credit: "Free Student Pack" },
    { name: "GitHub Actions", limit: "2000 min/mo private", safe: true, credit: "Free" },
    { name: "n8n", limit: "Unlimited self-hosted", safe: true, credit: "Free" },
    { name: "Make / Integromat", limit: "1000 ops/mo", safe: false, credit: "Free" },
    { name: "Skyvern", limit: "Browser automation", safe: true, credit: "Free" },
    { name: "BrowserCat", limit: "AI agent web", newBadge: true, safe: false, credit: "Free" },
    { name: "Cypress", limit: "Auto test recording", newBadge: true, safe: true, credit: "Free" },
    { name: "DigitalOcean", limit: "$200 Student Pack", safe: true, credit: "Student Pack" },
    { name: "Vercel", limit: "100GB, Free", safe: true, credit: "Safe free tier" },
  ],
};

const workflowCatalog: Record<ProjectValue | "web", WorkflowGroup[]> = {
  app: [
    { label: "Standard workflow", steps: ["GitHub Copilot → write code (free student)", "Next.js → full-stack framework (free)", "MongoDB Atlas or Supabase → database (512MB/500MB free)", "GitGuardian → API key leak scan (free)", "GitHub Actions → CI/CD 2000 min free", "Vercel → deploy 100GB/month free"] },
    { label: "With automation", steps: ["Everything above +", "n8n → database alerts + Discord notifications (free self-hosted)", "Sentry → production error tracking (Student Pack)", "Cypress → automated user flow testing (free open-source)"] },
  ],
  web: [
    { label: "Zero-cost pipeline", steps: ["Figma → design with Auto-Layout (code-ready)", "v0.dev or Anima → convert Figma to React/Next.js components", "VS Code + Cursor + Copilot → wire up logic (free students)", "GitHub → push to repo (CI/CD trigger)", "GitHub Actions → run Jest tests automatically (2000 min/month free)", "Vercel or Netlify → auto detect + build + deploy (free)"] },
    { label: "No-code", steps: ["Framer AI → describe your site → design + live site generated", "Or Webflow → complex visual design + CMS without backend code", "Connect your domain → done"] },
    { label: "Pro", steps: ["Figma → v0.dev → VS Code → GitHub → GitHub Actions + Cypress → Vercel", "n8n (self-hosted) → connect database changes to Discord alerts", "Cypress → record user flow videos on every deploy automatically"] },
  ],
  security: [
    { label: "Standard workflow", steps: ["GitHub Copilot → secure code suggestions", "Snyk → vulnerability scan on every push (200/month free)", "OWASP ZAP → full web security scan (free)", "GitGuardian → secrets leak prevention (free)", "Clerk or Auth0 → authentication (10K MAU free)", "GitHub Actions → automated security checks on every push"] },
  ],
  data: [
    { label: "Standard workflow", steps: ["GitHub Copilot → write data scripts", "Kaggle → free datasets + free GPU notebooks", "Google Colab → run ML models with free GPU", "Deepnote → team notebooks (free Student Pack)", "Metabase → analytics dashboard (open-source free)", "Tableau Student → professional visualization (free 1yr)", "MongoDB or Supabase → store results (free tier)"] },
  ],
  multilingual: [
    { label: "Local", steps: ["Ollama or LM Studio → run LLM on your machine (free, no limits, no API)", "Next.js → frontend + API routes (free)", "Vercel → deploy (100GB/month free)"] },
    { label: "Cloud", steps: ["Hugging Face → open models 30K chars/month free", "Google Translate API → 500K chars/month free", "Botpress or Voiceflow → no-code chatbot builder (free)", "Vercel → deploy (free)"] },
  ],
  visual: [
    { label: "Standard workflow", steps: ["Figma Education → UI design (free student)", "Canva Pro → graphics + thumbnails (free Student Pack)", "GitHub Copilot → code generation (free student)", "Gemini Vision API → image parsing (15 req/min free)", "Cloudinary → image storage 25GB free", "Vercel → deploy (free)"] },
  ],
  agent: [
    { label: "Standard workflow", steps: ["GitHub Copilot → agent code (free student)", "Make → 1000 operations/month free", "n8n → self-hosted unlimited workflows free", "BrowserCat → AI agent web access (free)", "GitHub Actions → 2000 min/month CI/CD", "Cypress → auto test videos on deploy (free)", "Vercel → serverless functions (free)", "DigitalOcean → background jobs ($200 Student)"] },
  ],
};

const questionChips: Record<ProjectValue | "web", string[]> = {
  app: ["Supabase vs MongoDB — which is better?", "Cursor vs Copilot — what is the difference?", "What is Vercel free bandwidth limit?"],
  web: ["How does v0.dev vs Anima compare?", "How does Framer AI work?", "Netlify vs Vercel — which to choose?"],
  security: ["Snyk vs SonarQube — what is the difference?", "How do I set up OWASP ZAP?", "Clerk vs Auth0 — which is better?"],
  data: ["How many free GPU hours on Kaggle?", "How to get Tableau student license?", "What exactly is Supabase?"],
  multilingual: ["Ollama vs LM Studio — which one?", "How to increase Hugging Face 30K limit?", "Botpress vs Voiceflow — which is better?"],
  visual: ["How much storage in Cloudinary free?", "Anima vs v0.dev for design to code?", "Icons8 vs Iconscout — which one?"],
  agent: ["How to self-host n8n?", "What does BrowserCat do?", "How to set up Cypress?"],
};

function PillButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${PILL_BASE} ${active ? PILL_SELECTED : PILL_DEFAULT}`}>
      {label}
    </button>
  );
}

function getProjectCategory(label: ProjectLabel): ProjectValue | "web" {
  if (label === "Web development") return "web";
  if (label === "Security/Auth") return "security";
  if (label === "Data/Research") return "data";
  if (label === "Multilingual/Chatbot") return "multilingual";
  if (label === "Image/Visual") return "visual";
  if (label === "Automation/Agent") return "agent";
  return "app";
}

function getProjectNote(model: RecommendedModel, category: ProjectValue | "web") {
  const safeNote = model.dataRetention ? "trains on data" : "data safe";
  const useCase = model.useCases[0] ?? "general use";
  const focus =
    category === "security" ? "security-heavy workflows"
    : category === "data" ? "research and analytics"
    : category === "multilingual" ? "language and chatbot tasks"
    : category === "visual" ? "image and visual reasoning"
    : category === "agent" ? "automation and tool use"
    : category === "web" ? "frontend and product delivery"
    : "full-stack app delivery";
  return `${focus} fit, with a strong bias toward ${useCase}. ${safeNote === "data safe" ? "Recommended for private workflows." : "Review privacy before using sensitive prompts."}`;
}

export default function ModelSelector() {
  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState<ProjectValue | "">("");
  const [projectLabel, setProjectLabel] = useState<ProjectLabel | "">("");
  const [projectFeedback, setProjectFeedback] = useState("");
  const [isStudent, setIsStudent] = useState<boolean | null>(null);
  const [studentFeedback, setStudentFeedback] = useState("");
  const [budget, setBudget] = useState<Budget | "">("");
  const [budgetFeedback, setBudgetFeedback] = useState("");
  const [sensitiveData, setSensitiveData] = useState<boolean | null>(null);
  const [sensitiveFeedback, setSensitiveFeedback] = useState("");
  const [models, setModels] = useState<RecommendedModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasFetched, setHasFetched] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<ResultTab>("top-models");
  const [activeWorkflowLabel, setActiveWorkflowLabel] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
  const [lastAiQuestion, setLastAiQuestion] = useState("");
  const [aiError, setAiError] = useState<"rate-limit" | "generic" | null>(null);
  const [conversationHeight, setConversationHeight] = useState(400);
  const resizeStartRef = useRef<{ y: number; height: number } | null>(null);

  const category = useMemo(() => {
    if (!projectLabel) return "app" as const;
    return getProjectCategory(projectLabel);
  }, [projectLabel]);

  const canGoNext = useMemo(() => {
    if (step === 1) return projectType !== "";
    if (step === 2) return isStudent !== null;
    if (step === 3) return budget !== "";
    if (step === 4) return sensitiveData !== null;
    return true;
  }, [step, projectType, isStudent, budget, sensitiveData]);

  const selectedWorkflowGroups = workflowCatalog[category];
  const selectedWorkflowGroup = selectedWorkflowGroups.find(g => g.label === activeWorkflowLabel) ?? selectedWorkflowGroups[0];
  const selectedTools = toolCatalog[category];
  const selectedQuestions = questionChips[category];

  const fetchRecommendations = async () => {
    if (!projectType || !budget || isStudent === null || sensitiveData === null) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectType, budget, sensitiveData, isStudent, performance: "balanced" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to fetch recommendations");
      const incoming = Array.isArray(data.models) ? data.models.slice(0, 3) : [];
      setModels(incoming.map((m: RecommendedModel, i: number) => ({ ...m, score: typeof m.score === "number" ? m.score : Math.max(0, 92 - i * 8), note: getProjectNote(m, category) })));
      setHasFetched(true);
      setActiveResultTab("top-models");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const sendQuestion = async (question?: string) => {
    const trimmed = (question || aiQuestion).trim();
    if (!trimmed || aiLoading) return;
    setAiMessages(prev => [...prev, { role: "user", text: trimmed }]);
    setAiQuestion("");
    setLastAiQuestion(trimmed);
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, projectType, budget, isStudent, sensitiveData }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.error || "";
        const isRate = msg.includes("429") || msg.includes("rate") || msg.includes("quota");
        setAiError(isRate ? "rate-limit" : "generic");
        setAiMessages(prev => [...prev, { role: "assistant", text: isRate ? "Rate limit reached — please wait 10 seconds and try again." : "Something went wrong while loading the AI answer." }]);
        return;
      }
      const answer = typeof data.reply === "string" ? data.reply : "I could not generate a response.";
      setAiMessages(prev => [...prev, { role: "assistant", text: answer }]);
    } catch {
      setAiError("generic");
      setAiMessages(prev => [...prev, { role: "assistant", text: "Something went wrong while loading the AI answer." }]);
    } finally {
      setAiLoading(false);
    }
  };

  const startResize = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    resizeStartRef.current = { y: e.clientY, height: conversationHeight };
    const onMove = (ev: MouseEvent) => {
      if (!resizeStartRef.current) return;
      setConversationHeight(Math.min(720, Math.max(200, resizeStartRef.current.height + ev.clientY - resizeStartRef.current.y)));
    };
    const onUp = () => { resizeStartRef.current = null; window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const resetWizard = () => {
    setStep(1); setProjectType(""); setProjectLabel(""); setProjectFeedback("");
    setIsStudent(null); setStudentFeedback(""); setBudget(""); setBudgetFeedback("");
    setSensitiveData(null); setSensitiveFeedback(""); setModels([]); setError("");
    setHasFetched(false); setActiveResultTab("top-models"); setActiveWorkflowLabel("");
    setAiQuestion(""); setAiMessages([]); setLastAiQuestion(""); setAiError(null);
  };

  return (
    <section className="w-full max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Recommendation Wizard</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Answer 4 quick steps, then get your top 3 model recommendations.</p>
      </div>

      <div className="mb-6 flex items-center justify-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={`h-3 w-3 rounded-full ${i + 1 === step ? "bg-[#7C3AED]" : "bg-gray-300 dark:bg-gray-700"}`} />
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">

        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Step 1: Project type</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Choose the closest match for your build.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {projectOptions.map(opt => (
                <PillButton key={opt.label} active={projectLabel === opt.label} label={opt.label}
                  onClick={() => { setProjectType(opt.value); setProjectLabel(opt.label); setProjectFeedback(opt.feedback); setActiveWorkflowLabel(workflowCatalog[getProjectCategory(opt.label)][0]?.label ?? ""); setActiveResultTab("top-models"); setError(""); }} />
              ))}
            </div>
            {projectFeedback && <p className="mt-4 text-sm text-green-600">{projectFeedback}</p>}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Step 2: Are you a student?</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">This helps us prioritize free tiers and education offers.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {studentOptions.map(opt => (
                <PillButton key={opt.label} active={isStudent === opt.value} label={opt.label}
                  onClick={() => { setIsStudent(opt.value); setStudentFeedback(opt.feedback); setError(""); }} />
              ))}
            </div>
            {studentFeedback && <p className="mt-4 text-sm text-green-600">{studentFeedback}</p>}
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Step 3: Budget</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Pick your monthly budget range.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {budgetOptions.map(opt => (
                <PillButton key={opt.value} active={budget === opt.value} label={opt.label}
                  onClick={() => { setBudget(opt.value); setBudgetFeedback(opt.feedback); setError(""); }} />
              ))}
            </div>
            {budgetFeedback && <p className="mt-4 text-sm text-green-600">{budgetFeedback}</p>}
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Step 4: Sensitive data?</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Choose your data privacy constraint level.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {sensitiveOptions.map(opt => (
                <PillButton key={opt.label} active={sensitiveData === opt.value} label={opt.label}
                  onClick={() => { setSensitiveData(opt.value); setSensitiveFeedback(opt.feedback); setError(""); }} />
              ))}
            </div>
            {sensitiveFeedback && <p className="mt-4 text-sm text-green-600">{sensitiveFeedback}</p>}
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Step 5: Results</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Get your best 3 models based on project type, budget, and privacy.</p>
            <div className="mt-5">
              <button type="button" onClick={fetchRecommendations} disabled={loading}
                className="rounded-full border border-[#7C3AED] bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Getting recommendations..." : "Get Recommendations"}
              </button>
            </div>
            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            {hasFetched && models.length === 0 && !loading && !error && (
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">No models matched these filters. Try changing budget or privacy selections.</p>
            )}
            {models.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {models.map((model, index) => {
                  const progress = Math.max(0, Math.min(100, model.score ?? Math.max(0, 92 - index * 8)));
                  return (
                    <article key={model._id} className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white">{model.name}</h3>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{model.provider}</p>
                        </div>
                        {index === 0 && <span className="rounded-full bg-[#7C3AED] px-3 py-1 text-xs font-semibold text-white">Top pick</span>}
                      </div>
                      <div className="mb-3">
                        <div className="mb-1 flex items-center justify-between text-sm text-gray-700 dark:text-gray-300">
                          <span>Score</span><span className="font-semibold">{progress}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                          <div className="h-2 rounded-full bg-[#7C3AED]" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{model.note}</p>
                      <div className="mt-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${model.dataRetention ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                          {model.dataRetention ? "trains on data" : "data safe"}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {models.length > 0 && (
              <div className="mt-8 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4 dark:border-gray-800">
                  {resultTabs.map(tab => (
                    <button key={tab.id} type="button" onClick={() => setActiveResultTab(tab.id)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${activeResultTab === tab.id ? "border-[#7C3AED] bg-[#7C3AED] text-white" : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"}`}>
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeResultTab === "free-tools" && (
                  <div className="pt-4">
                    {isStudent && <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">Student Pack active — extra credits marked below</div>}
                    <div className="space-y-3">
                      {selectedTools.map(tool => (
                        <div key={tool.name} className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">{tool.name}</p>
                              {tool.newBadge && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">New</span>}
                            </div>
                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{tool.limit}</p>
                            {!tool.safe && <p className="mt-1 text-xs font-medium text-red-600">trains on inputs</p>}
                          </div>
                          <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tool.safe ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{tool.credit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeResultTab === "workflow" && (
                  <div className="pt-4">
                    <div className="flex flex-wrap gap-2">
                      {selectedWorkflowGroups.map(group => (
                        <button key={group.label} type="button" onClick={() => setActiveWorkflowLabel(group.label)}
                          className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${activeWorkflowLabel === group.label ? "border-[#7C3AED] bg-[#7C3AED] text-white" : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"}`}>
                          {group.label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 space-y-3">
                      {selectedWorkflowGroup?.steps.map((s, i) => (
                        <div key={`${selectedWorkflowGroup.label}-${i}`} className="flex gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-sm font-semibold text-white">{i + 1}</span>
                          <p className="pt-1 text-sm text-gray-700 dark:text-gray-300">{s}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeResultTab === "ask-ai" && (
                  <div className="pt-4">
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                      <div className="space-y-4 overflow-y-auto pr-1" style={{ height: `${conversationHeight}px` }}>
                        {aiMessages.length === 0 && (
                          <div className="rounded-xl border border-dashed border-[#7C3AED]/40 bg-white px-4 py-4 text-sm text-gray-700 dark:bg-gray-950 dark:text-gray-300">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C3AED]">ModelMatch AI Assistant</p>
                            <p className="mt-2 leading-6">Ask anything about free developer tools, model comparisons, or your tech stack.</p>
                          </div>
                        )}
                        {aiMessages.map((msg, i) => (
                          <div key={`${msg.role}-${i}`} className={`rounded-xl border px-4 py-4 ${msg.role === "user" ? "border-[#7C3AED] bg-[#7C3AED]/10 text-gray-900 dark:text-white" : "border-gray-200 bg-white text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"}`}>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C3AED]">{msg.role === "user" ? "You" : "ModelMatch AI"}</p>
                            {msg.role === "assistant" ? (
                              <div className="prose prose-sm mt-2 max-w-none text-sm leading-7 dark:prose-invert">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                              </div>
                            ) : (
                              <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{msg.text}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex justify-center">
                        <button type="button" onMouseDown={startResize} className="cursor-row-resize rounded-full border border-gray-300 bg-white px-3 py-1 text-[11px] font-medium text-gray-600 hover:border-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                          Drag to resize
                        </button>
                      </div>
                    </div>

                    {aiLoading && <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Loading answer from AI assistant...</p>}

                    {aiError === "rate-limit" && !aiLoading && (
                      <div className="mt-4 flex items-center gap-2">
                        <button type="button" onClick={() => sendQuestion(lastAiQuestion)} disabled={aiLoading}
                          className="rounded-full border border-[#7C3AED] bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-60">
                          Retry
                        </button>
                        <p className="text-xs text-amber-700 dark:text-amber-300">(Wait 10 seconds before retrying)</p>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedQuestions.map(q => (
                        <button key={q} type="button" onClick={() => setAiQuestion(q)}
                          className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:border-gray-400">
                          {q}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-col gap-3 md:flex-row">
                      <input value={aiQuestion} onChange={e => { setAiQuestion(e.target.value); setAiError(null); }}
                        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendQuestion(); } }}
                        placeholder="Ask anything about your stack..."
                        className="flex-1 rounded-full border border-gray-300 bg-white px-5 py-3 text-sm text-gray-900 outline-none focus:border-[#7C3AED] dark:border-gray-700 dark:bg-gray-950 dark:text-white" />
                      <button type="button" onClick={() => sendQuestion()} disabled={aiLoading || aiQuestion.trim().length === 0}
                        className="rounded-full border border-[#7C3AED] bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60">
                        {aiLoading ? "Sending..." : "Send"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button type="button" onClick={() => setStep(p => Math.max(1, p - 1))} disabled={step === 1 || loading || aiLoading}
            className="rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
            Previous
          </button>
          <div className="flex items-center gap-3">
            {step === 5 && (
              <button type="button" onClick={resetWizard} disabled={loading || aiLoading}
                className="rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                Start Over
              </button>
            )}
            {step < 5 && (
              <button type="button" onClick={() => { if (canGoNext) setStep(p => p + 1); }} disabled={!canGoNext || loading || aiLoading}
                className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${canGoNext && !loading && !aiLoading ? "border-[#7C3AED] bg-[#7C3AED] text-white hover:bg-[#6D28D9]" : "cursor-not-allowed border-gray-300 bg-gray-200 text-gray-500"}`}>
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}