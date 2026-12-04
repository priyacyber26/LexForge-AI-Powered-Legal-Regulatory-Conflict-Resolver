import { Scale, ArrowRight, Upload, ShieldCheck, FileSearch, Gauge, CheckCircle2, Sparkles, Download, Layers } from 'lucide-react';

interface LandingProps {
  onGetStarted: () => void;
}

const features = [
  {
    icon: FileSearch,
    title: 'Clause-level comparison',
    description:
      'LexForge reads both documents clause by clause and pinpoints exactly where the language diverges, with side-by-side excerpts.',
  },
  {
    icon: ShieldCheck,
    title: 'Severity-ranked conflicts',
    description:
      'Every conflict is graded High, Medium, or Low so your legal team can triage exposure in minutes, not days.',
  },
  {
    icon: Sparkles,
    title: 'Suggested resolutions',
    description:
      'Each finding ships with a practical redline recommendation and the regulation or standard behind it.',
  },
  {
    icon: Download,
    title: 'Board-ready reports',
    description:
      'Export a formatted compliance report as PDF or Markdown, or hand off the structured JSON to your CLM system.',
  },
];

const steps = [
  { icon: Upload, title: 'Upload two documents', text: 'PDF, DOCX, or TXT — a baseline and a revision, or any two agreements.' },
  { icon: Layers, title: 'AI cross-examines', text: 'The engine maps clauses, matches counterparts, and detects contradictions.' },
  { icon: Gauge, title: 'Resolve with confidence', text: 'Review ranked conflicts, apply suggestions, and download the report.' },
];

const stats = [
  { value: '12,400+', label: 'Documents analyzed' },
  { value: '38,000+', label: 'Conflicts detected' },
  { value: '94%', label: 'Teams report faster review' },
  { value: 'SOC 2', label: 'Grade infrastructure' },
];

export default function Landing({ onGetStarted }: LandingProps) {
  return (
    <div className="bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 shadow-sm shadow-blue-200">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">LexForge</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-blue-700">Features</a>
            <a href="#how" className="transition hover:text-blue-700">How it works</a>
            <a href="#pricing" className="transition hover:text-blue-700">Pricing</a>
          </nav>
          <button
            onClick={onGetStarted}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Open Dashboard
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(37,99,235,0.10),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered regulatory conflict resolution
            </span>
            <h1 className="animate-fade-up delay-100 mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl sm:leading-[1.1]">
              Find every legal conflict
              <span className="block text-blue-600">before your counterparty does.</span>
            </h1>
            <p className="animate-fade-up delay-200 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
              Upload two contracts, policies, or regulatory filings. LexForge cross-examines
              them clause by clause, flags contradictions with severity grades, and suggests
              the exact redline to resolve each one.
            </p>
            <div className="animate-fade-up delay-300 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={onGetStarted}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-300 transition hover:bg-blue-700 sm:w-auto"
              >
                Analyze your documents
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how"
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 sm:w-auto"
              >
                See how it works
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              PDF &amp; DOCX supported · No account required · Results persist in your workspace
            </p>
          </div>

          {/* Dashboard preview mock */}
          <div className="animate-fade-up delay-200 mx-auto mt-14 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-xl shadow-slate-200/60 sm:p-4">
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-3 text-xs font-medium text-slate-400">Conflict Report — MSA v3 vs. Vendor Redline</span>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-3">
                {[
                  { s: 'High', n: 3, cls: 'border-red-200 bg-red-50 text-red-700' },
                  { s: 'Medium', n: 4, cls: 'border-amber-200 bg-amber-50 text-amber-700' },
                  { s: 'Low', n: 2, cls: 'border-sky-200 bg-sky-50 text-sky-700' },
                ].map((c) => (
                  <div key={c.s} className={`rounded-lg border p-4 ${c.cls}`}>
                    <p className="text-2xl font-bold">{c.n}</p>
                    <p className="text-xs font-semibold uppercase tracking-wide">{c.s} severity</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2 px-4 pb-5">
                {['Limitation of Liability', 'Payment Terms', 'Governing Law & Disputes'].map((clause, i) => (
                  <div key={clause} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-2.5">
                    <span className="text-sm font-medium text-slate-700">{clause}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        i === 0 ? 'bg-red-100 text-red-700' : i === 1 ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {i === 0 ? 'High' : i === 1 ? 'Medium' : 'Low'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 text-center sm:px-6 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold tracking-tight text-blue-700">{s.value}</p>
              <p className="mt-1 text-sm text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Built for legal teams that move fast
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Everything you need to reconcile conflicting agreements — from first upload to final report.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/60"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Three steps to a clean contract
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-md shadow-blue-200">
                  <s.icon className="h-6 w-6" />
                </div>
                <span className="absolute -right-1 top-0 hidden h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white md:flex">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Simple pricing</h2>
          <p className="mt-4 text-lg text-slate-600">Start free. Upgrade when your contract volume does.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              name: 'Starter', price: '$0', period: '/month',
              items: ['3 analyses per month', 'PDF & DOCX upload', 'Severity-ranked conflicts', 'Markdown reports'],
              cta: 'Start free', highlight: false,
            },
            {
              name: 'Professional', price: '$79', period: '/month',
              items: ['Unlimited analyses', 'Priority AI engine', 'PDF & JSON export', 'Analysis history & search', 'Email support'],
              cta: 'Open Dashboard', highlight: true,
            },
            {
              name: 'Enterprise', price: 'Custom', period: '',
              items: ['SSO & audit logs', 'Custom playbooks', 'Dedicated success manager', 'SLA & DPA'],
              cta: 'Talk to sales', highlight: false,
            },
          ].map((p) => (
            <div
              key={p.name}
              className={`relative rounded-2xl border p-8 ${
                p.highlight
                  ? 'border-blue-600 bg-white shadow-xl shadow-blue-100/70'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-semibold text-slate-900">{p.name}</h3>
              <p className="mt-3">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900">{p.price}</span>
                <span className="text-sm text-slate-500">{p.period}</span>
              </p>
              <ul className="mt-6 space-y-3">
                {p.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                onClick={p.name !== 'Enterprise' ? onGetStarted : undefined}
                className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  p.highlight
                    ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-700">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6">
          <h2 className="max-w-2xl font-serif-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your next conflict is already in the fine print.
          </h2>
          <button
            onClick={onGetStarted}
            className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            Run your first analysis
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-slate-900">LexForge</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 LexForge. AI-assisted analysis is not legal advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
