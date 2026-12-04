import { useRef, useState } from 'react';
import { Upload as UploadIcon, FileText, X, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { extractText } from '@/lib/extract';

export interface LoadedFile {
  file: File;
  text: string;
  chars: number;
}

interface FileSlotProps {
  label: string;
  hint: string;
  loaded: LoadedFile | null;
  onLoaded: (f: LoadedFile) => void;
  onClear: () => void;
}

function FileSlot({ label, hint, loaded, onLoaded, onClear }: FileSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  async function handleFile(f: File | undefined) {
    if (!f) return;
    const ok = /\.(pdf|docx?|txt|md)$/i.test(f.name) || f.type === 'text/plain';
    if (!ok) {
      setError('Unsupported format. Use PDF, DOCX, or TXT.');
      return;
    }
    if (f.size > 25 * 1024 * 1024) {
      setError('File is larger than 25 MB.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const { text } = await extractText(f);
      onLoaded({ file: f, text, chars: text.length });
    } catch {
      setError('Could not read that file. Try a different export.');
    } finally {
      setBusy(false);
    }
  }

  if (loaded) {
    return (
      <div className="animate-fade-in rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{loaded.file.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {(loaded.file.size / 1024).toFixed(0)} KB · {loaded.chars.toLocaleString()} characters extracted
              </p>
            </div>
          </div>
          <button
            onClick={onClear}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-white hover:text-red-600"
            aria-label={`Remove ${label}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
        className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition ${
          drag
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/40'
        }`}
      >
        {busy ? (
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        ) : (
          <UploadIcon className="h-8 w-8 text-slate-400" />
        )}
        <p className="mt-3 text-sm font-semibold text-slate-700">
          {busy ? 'Extracting text…' : `Upload ${label}`}
        </p>
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
        <span className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
          Browse file
        </span>
      </button>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt,.md,text/plain"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

interface UploadPanelProps {
  docA: LoadedFile | null;
  docB: LoadedFile | null;
  title: string;
  onTitleChange: (t: string) => void;
  onDocA: (f: LoadedFile) => void;
  onDocB: (f: LoadedFile) => void;
  onClearA: () => void;
  onClearB: () => void;
  onAnalyze: () => void;
  analyzing: boolean;
}

export default function UploadPanel({
  docA, docB, title, onTitleChange, onDocA, onDocB, onClearA, onClearB, onAnalyze, analyzing,
}: UploadPanelProps) {
  const ready = docA && docB && title.trim().length > 0 && !analyzing;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-blue-600" />
        <h2 className="font-semibold text-slate-900">New conflict analysis</h2>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Provide a baseline document and the version you want checked against it.
      </p>

      <label className="mt-5 block">
        <span className="text-sm font-medium text-slate-700">Analysis name</span>
        <input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="e.g. Master MSA v3 vs. Vendor Redline"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </label>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <FileSlot
          label="Document A (baseline)"
          hint="PDF, DOCX, or TXT · up to 25 MB"
          loaded={docA}
          onLoaded={onDocA}
          onClear={onClearA}
        />
        <FileSlot
          label="Document B (comparison)"
          hint="PDF, DOCX, or TXT · up to 25 MB"
          loaded={docB}
          onLoaded={onDocB}
          onClear={onClearB}
        />
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <p className="text-xs text-slate-500">
          {ready
            ? 'Both documents are loaded and ready.'
            : 'Name the analysis and upload both documents to continue.'}
        </p>
        <button
          onClick={onAnalyze}
          disabled={!ready}
          className={`inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold shadow-sm transition ${
            ready
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'cursor-not-allowed bg-slate-200 text-slate-400 shadow-none'
          }`}
        >
          {analyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Run analysis
            </>
          )}
        </button>
      </div>
    </div>
  );
}
