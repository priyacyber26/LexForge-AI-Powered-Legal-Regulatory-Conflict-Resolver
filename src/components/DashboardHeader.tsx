import { Scale, ArrowLeft } from 'lucide-react';

interface DashboardHeaderProps {
  onHome: () => void;
}

export default function DashboardHeader({ onHome }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onHome}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 shadow-sm shadow-blue-200 transition hover:bg-blue-700"
            aria-label="Back to landing page"
          >
            <Scale className="h-5 w-5 text-white" />
          </button>
          <button onClick={onHome} className="hidden text-lg font-bold tracking-tight text-slate-900 sm:block">
            LexForge
          </button>
          <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-500 md:block">
            Workspace
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onHome}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Landing page</span>
          </button>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            LF
          </span>
        </div>
      </div>
    </header>
  );
}
