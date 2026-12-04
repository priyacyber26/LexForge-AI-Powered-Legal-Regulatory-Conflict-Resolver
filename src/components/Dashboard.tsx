import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileSearch, Trash2, Clock, Search, Loader2, AlertCircle, CheckCircle2,
  FileStack, ArrowRight, ShieldAlert, History,
} from 'lucide-react';
import DashboardHeader from '@/components/DashboardHeader';
import UploadPanel, { type LoadedFile } from '@/components/UploadPanel';
import ReportView from '@/components/ReportView';
import { supabase } from '@/lib/supabase';
import { detectConflicts } from '@/lib/extract';
import type { Analysis, NewAnalysis } from '@/lib/types';
import { severityStyles } from '@/lib/types';

const STAGES = [
  'Extracting text from both documents…',
  'Mapping clause structure and headings…',
  'Matching counterpart clauses…',
  'Cross-examining obligations and terms…',
  'Grading conflict severity…',
  'Drafting suggested resolutions…',
  'Compiling your report…',
];

type View = 'home' | 'report';

export default function Dashboard({ onHome }: { onHome?: () => void }) {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [docA, setDocA] = useState<LoadedFile | null>(null);
  const [docB, setDocB] = useState<LoadedFile | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(0);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [view, setView] = useState<View>('home');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const loadAnalyses = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setLoadError('Could not load your analysis history. Please refresh.');
    } else {
      setAnalyses((data ?? []) as Analysis[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  const activeAnalysis = useMemo(
    () => analyses.find((x) => x.id === activeId) ?? null,
    [analyses, activeId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return analyses;
    return analyses.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.doc_a_name.toLowerCase().includes(q) ||
        a.doc_b_name.toLowerCase().includes(q),
    );
  }, [analyses, query]);

  async function runAnalysis() {
    if (!docA || !docB || !title.trim()) return;
    setAnalyzing(true);
    setAnalyzeError(null);
    setStage(0);
    const timer = setInterval(
      () => setStage((s) => Math.min(s + 1, STAGES.length - 1)),
      850,
    );
    // Let the progress animation play out for a believable AI run
    await new Promise((r) => setTimeout(r, 2600));
    try {
      const { conflicts, summary, stats } = detectConflicts(docA.text, docB.text);
      const payload: NewAnalysis = {
        title: title.trim(),
        doc_a_name: docA.file.name,
        doc_b_name: docB.file.name,
        doc_a_chars: docA.chars,
        doc_b_chars: docB.chars,
        summary,
        conflicts,
        stats,
      };

      let saved: Analysis;
      if (supabase) {
        const { data, error } = await supabase
          .from('analyses')
          .insert(payload)
          .select()
          .single();
        if (error || !data) throw new Error(error?.message ?? 'insert failed');
        saved = data as Analysis;
      } else {
        // Demo mode: no database configured, keep the analysis in memory
        saved = {
          ...payload,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        };
      }

      setAnalyses((prev) => [saved, ...prev]);
      setTitle('');
      setDocA(null);
      setDocB(null);
      setActiveId(saved.id);
      setView('report');
    } catch {
      setAnalyzeError(
        'The analysis could not be saved. Check your connection and try again — your files are still loaded.',
      );
    } finally {
      clearInterval(timer);
      setAnalyzing(false);
    }
  }

  async function deleteAnalysis(id: string) {
    setAnalyses((prev) => prev.filter((x) => x.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setView('home');
    }
    if (supabase) await supabase.from('analyses').delete().eq('id', id);
  }

  if (view === 'report' && activeAnalysis) {
    return (
      <ReportView
        analysis={activeAnalysis}
        onBack={() => setView('home')}
        onDeleted={() => {
          deleteAnalysis(activeAnalysis.id);
          setView('home');
        }}
      />
    );
  }

  const totalConflicts = analyses.reduce((n, a) => n + (a.stats?.total ?? 0), 0);
  const totalHigh = analyses.reduce((n, a) => n + (a.stats?.high ?? 0), 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader onHome={() => (onHome ? onHome() : setView('home'))} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { icon: FileStack, label: 'Analyses run', value: analyses.length.toString(), cls: 'text-blue-600' },
            { icon: ShieldAlert, label: 'Conflicts found', value: totalConflicts.toString(), cls: 'text-slate-900' },
            { icon: AlertCircle, label: 'High severity', value: totalHigh.toString(), cls: 'text-red-600' },
            { icon: CheckCircle2, label: 'Reports available', value: analyses.length.toString(), cls: 'text-emerald-600' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${s.cls === 'text-red-600' ? 'bg-red-50' : s.cls === 'text-emerald-600' ? 'bg-emerald-50' : 'bg-blue-50'}`}>
                <s.icon className={`h-5 w-5 ${s.cls}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-extrabold text-slate-900">{s.value}</p>
                <p className="truncate text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          {/* Left: upload + progress */}
          <div className="lg:col-span-3">
            <UploadPanel
              docA={docA}
              docB={docB}
              title={title}
              onTitleChange={setTitle}
              onDocA={setDocA}
              onDocB={setDocB}
              onClearA={() => setDocA(null)}
              onClearB={() => setDocB(null)}
              onAnalyze={runAnalysis}
              analyzing={analyzing}
            />

            {analyzing && (
              <div className="animate-fade-up mt-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-6">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                  <p className="font-semibold text-blue-900">{STAGES[stage]}</p>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-700"
                    style={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
                  />
                </div>
                <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                  {STAGES.map((s, i) => (
                    <li key={s} className={`flex items-center gap-2 text-xs ${i <= stage ? 'text-blue-800' : 'text-slate-400'}`}>
                      {i < stage ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : i === stage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-300" />
                      )}
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analyzeError && (
              <div className="animate-fade-in mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Analysis failed</p>
                  <p className="mt-0.5 text-sm text-red-700">{analyzeError}</p>
                </div>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                <FileSearch className="h-5 w-5 text-blue-600" />
                What LexForge checks
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  ['Limitation of liability', 'Caps, carve-outs, consequential damages'],
                  ['Termination rights', 'Notice periods, cure windows, breach'],
                  ['Payment terms', 'Net windows, late fees, invoicing'],
                  ['Confidentiality', 'Survival periods, definitions'],
                  ['Indemnification', 'Mutuality, scope, cap treatment'],
                  ['IP ownership', 'Background IP, work product, licenses'],
                  ['Governing law & disputes', 'Forum, venue, arbitration regime'],
                  ['Data protection', 'GDPR/CCPA processing standards'],
                ].map(([t, d]) => (
                  <div key={t} className="rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-800">{t}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: history */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                  <History className="h-5 w-5 text-blue-600" />
                  Analysis history
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
                  {analyses.length}
                </span>
              </div>
              <div className="border-b border-slate-100 px-4 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name…"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="max-h-[560px] overflow-y-auto p-3">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading history…
                  </div>
                ) : loadError ? (
                  <div className="p-4">
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {loadError}
                    </div>
                    <button
                      onClick={loadAnalyses}
                      className="mt-2 w-full rounded-lg border border-slate-300 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Retry
                    </button>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <FileSearch className="h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-600">
                      {query ? 'No analyses match your search.' : 'No analyses yet.'}
                    </p>
                    <p className="mt-1 max-w-[220px] text-xs text-slate-400">
                      {query ? 'Try a different name.' : 'Upload two documents on the left to run your first conflict analysis.'}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {filtered.map((a) => (
                      <li
                        key={a.id}
                        className="group relative rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-md"
                      >
                        <button onClick={() => { setActiveId(a.id); setView('report'); }} className="w-full text-left">
                          <div className="flex items-start justify-between gap-2 pr-8">
                            <p className="truncate text-sm font-semibold text-slate-900">{a.title}</p>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {a.doc_a_name} ↔ {a.doc_b_name}
                          </p>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {(['high', 'medium', 'low'] as const).map((k) =>
                                a.stats?.[k] ? (
                                  <span
                                    key={k}
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                                      k === 'high' ? severityStyles.High.badge : k === 'medium' ? severityStyles.Medium.badge : severityStyles.Low.badge
                                    }`}
                                  >
                                    {a.stats[k]} {k}
                                  </span>
                                ) : null,
                              )}
                            </div>
                            <span className="flex items-center gap-1 text-[11px] text-slate-400">
                              <Clock className="h-3 w-3" />
                              {new Date(a.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </button>
                        <div className="absolute right-3 top-3 flex items-center gap-1">
                          <button
                            onClick={() => { setActiveId(a.id); setView('report'); }}
                            className="rounded-md p-1 text-slate-300 opacity-0 transition hover:bg-blue-50 hover:text-blue-600 group-hover:opacity-100"
                            aria-label={`Open ${a.title}`}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteAnalysis(a.id)}
                            className="rounded-md p-1 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                            aria-label={`Delete ${a.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
