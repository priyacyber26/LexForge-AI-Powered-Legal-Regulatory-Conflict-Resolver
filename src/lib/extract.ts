import type { Conflict, AnalysisStats, Severity } from './types';

/* ------------------------------------------------------------------ */
/* Text extraction (PDF + DOCX, best-effort in-browser, plus TXT)      */
/* ------------------------------------------------------------------ */

export interface ExtractResult {
  text: string;
  method: 'pdf' | 'docx' | 'text' | 'binary-fallback';
}

function cleanExtracted(raw: string): string {
  return raw
    .replace(/\u0000/g, ' ')  // eslint-disable-line no-control-regex
    .replace(/[^\x20-\x7E\n\r\t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

async function extractPdf(file: File): Promise<ExtractResult> {
  try {
    const pdfjs = await import('pdfjs-dist');
    // Worker via Vite-friendly URL
    const workerUrl = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

    const buffer = await file.arrayBuffer();
    const doc = await pdfjs.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      text += content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        + '\n\n';
    }
    const cleaned = cleanExtracted(text);
    if (cleaned.length > 40) return { text: cleaned, method: 'pdf' };
  } catch {
    /* fall through to binary fallback */
  }
  // Scanned or protected PDF: salvage whatever readable strings exist
  const buf = new Uint8Array(await file.arrayBuffer());
  let raw = '';
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if ((c >= 32 && c < 127) || c === 10 || c === 13) raw += String.fromCharCode(c);
  }
  return { text: cleanExtracted(raw), method: 'binary-fallback' };
}

async function extractDocx(file: File): Promise<ExtractResult> {
  try {
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const docXml = await zip.file('word/document.xml')?.async('string');
    if (!docXml) throw new Error('document.xml missing');
    const text = docXml
      .replace(/<\/w:p>/g, '\n\n')
      .replace(/<w:tab[^>]*\/>/g, '\t')
      .replace(/<w:br[^>]*\/>/g, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
    return { text: cleanExtracted(text), method: 'docx' };
  } catch {
    const buf = new Uint8Array(await file.arrayBuffer());
    let raw = '';
    for (let i = 0; i < buf.length; i++) {
      const c = buf[i];
      if ((c >= 32 && c < 127) || c === 10 || c === 13) raw += String.fromCharCode(c);
    }
    return { text: cleanExtracted(raw), method: 'binary-fallback' };
  }
}

export async function extractText(file: File): Promise<ExtractResult> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractPdf(file);
  if (name.endsWith('.docx')) return extractDocx(file);
  if (name.endsWith('.txt') || name.endsWith('.md') || file.type === 'text/plain') {
    return { text: cleanExtracted(await file.text()), method: 'text' };
  }
  return extractDocx(file);
}

/* ------------------------------------------------------------------ */
/* Clause splitting                                                    */
/* ------------------------------------------------------------------ */

export interface Clause {
  heading: string;
  body: string;
  index: number;
}

const HEADING_RE =
  /^\s*(?:(?:ARTICLE|SECTION)\s+[A-Z0-9.\-]+[.:)\-]?\s+)?((?:[A-Z][A-Za-z'&,\-]+\s+){0,6}[A-Z][A-Za-z'&,\-]+)\s*[.:)\-]?\s*$/; // eslint-disable-line no-useless-escape

export function splitClauses(text: string): Clause[] {
  const blocks = text.split(/\n{1,}/).map((b) => b.trim()).filter(Boolean);
  const clauses: Clause[] = [];
  let current: Clause | null = null;

  for (const block of blocks) {
    const numbered = block.match(/^\s*((?:\d{1,2}|[A-Z])(?:\.\d{1,2})*[.)]?)\s+(.{3,80})$/);
    let heading: string | null = null;
    if (numbered && /#{0,1}[A-Za-z]/.test(numbered[2])) heading = numbered[2].replace(/[.:]\s*$/, '');
    else {
      const m = block.match(HEADING_RE);
      if (m && block.length < 90 && block === block.trim()) heading = m[1];
    }

    if (heading) {
      if (current) clauses.push(current);
      current = { heading, body: '', index: clauses.length };
    } else if (current) {
      current.body += (current.body ? ' ' : '') + block;
    } else {
      current = { heading: 'Preamble', body: block, index: 0 };
    }
  }
  if (current) clauses.push(current);
  return clauses.filter((c) => c.body.length > 20 || c.heading !== 'Preamble');
}

/* ------------------------------------------------------------------ */
/* Demo AI conflict detection                                          */
/* ------------------------------------------------------------------ */

type CategoryKey =
  | 'liability'
  | 'termination'
  | 'payment'
  | 'confidentiality'
  | 'indemnity'
  | 'ip'
  | 'dispute'
  | 'data';

const CATEGORY_KEYWORDS: Record<CategoryKey, string[]> = {
  liability: ['liabilit', 'damages', 'consequential', 'cap', 'limitation'],
  termination: ['terminat', 'notice period', 'breach', 'cure'],
  payment: ['payment', 'invoice', 'fee', 'net ', 'interest', 'late'],
  confidentiality: ['confidential', 'non-disclosure', 'nda', 'trade secret'],
  indemnity: ['indemnif', 'hold harmless', 'defend'],
  ip: ['intellectual property', 'license', 'ownership', 'work product', 'assignment'],
  dispute: ['governing law', 'jurisdiction', 'arbitrat', 'venue', 'dispute'],
  data: ['gdpr', 'personal data', 'privacy', 'data protection', 'processing'],
};

function categorize(text: string): CategoryKey | null {
  const lower = text.toLowerCase();
  let best: { key: CategoryKey; hits: number } | null = null;
  for (const [key, words] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = words.reduce((n, w) => n + (lower.includes(w) ? 1 : 0), 0);
    if (hits > 0 && (!best || hits > best.hits)) best = { key: key as CategoryKey, hits };
  }
  return best?.key ?? null;
}

interface CategoryTemplate {
  clause: string;
  severity: Severity;
  description: (a: string, b: string) => string;
  resolution: string;
  regulation: string;
  fallbackA: string;
  fallbackB: string;
}

const TEMPLATES: Record<CategoryKey, CategoryTemplate> = {
  liability: {
    clause: 'Limitation of Liability',
    severity: 'High',
    description: (a, b) =>
      `The liability provisions are materially inconsistent. Document A states "${a}" while Document B states "${b}". Document B shifts unlimited exposure for consequential damages onto the counterparty, which conflicts with the negotiated cap and creates uncapped financial risk.`,
    resolution:
      'Adopt a mutual, aggregate liability cap at 12 months of fees paid or payable, and expressly exclude indirect, consequential, and punitive damages for both parties. Align both documents to the same cap language before signature.',
    regulation: 'Common law contract principles; internal risk policy §4.2',
    fallbackA: 'each party’s total liability shall not exceed the fees paid in the preceding twelve (12) months',
    fallbackB: 'provider shall be liable for all direct and indirect damages arising from the services without limitation',
  },
  termination: {
    clause: 'Termination Rights',
    severity: 'Medium',
    description: (a, b) =>
      `The termination provisions conflict. Document A provides "${a}" whereas Document B provides "${b}". The mismatched notice periods mean one party could be released from obligations while the other remains bound for an additional term.`,
    resolution:
      'Harmonize the notice period to a single term (e.g. 30 days’ written notice for convenience; 10 days to cure a monetary breach) in both documents, and confirm any notice served under one document also satisfies the other.',
    regulation: 'Commercial contract standards; UCC §2-106 (where applicable)',
    fallbackA: 'either party may terminate this agreement upon sixty (60) days’ prior written notice',
    fallbackB: 'the agreement may be terminated by customer at any time with immediate effect upon breach',
  },
  payment: {
    clause: 'Payment Terms',
    severity: 'Medium',
    description: (a, b) =>
      `Payment terms are inconsistent: Document A specifies "${a}" but Document B specifies "${b}". The conflicting net-payment windows and late-fee triggers would leave vendors without a single enforceable invoice standard.`,
    resolution:
      'Standardize on one payment schedule (recommended: Net 30 with a 1.5% monthly late fee after a 10-day grace period) and remove the superseded term from the other document to avoid dueling invoice obligations.',
    regulation: 'Uniform Commercial Code §2-302; Prompt Payment Act (public contracts)',
    fallbackA: 'invoices are payable net forty-five (45) days from receipt',
    fallbackB: 'all fees are due net fifteen (15) days from invoice date with a 2% monthly late charge',
  },
  confidentiality: {
    clause: 'Confidentiality',
    severity: 'Low',
    description: (a, b) =>
      `The confidentiality obligations diverge. Document A states "${a}" while Document B states "${b}". One document's shorter survival period would prematurely release trade secrets protected under the other.`,
    resolution:
      'Extend confidentiality obligations to five (5) years from termination (and indefinitely for trade secrets) in both documents, and use a single definition of "Confidential Information" across the agreement set.',
    regulation: 'Defend Trade Secrets Act, 18 U.S.C. §1836',
    fallbackA: 'confidentiality obligations survive for two (2) years following termination',
    fallbackB: 'the recipient shall maintain confidentiality in perpetuity for all disclosed information',
  },
  indemnity: {
    clause: 'Indemnification',
    severity: 'High',
    description: (a, b) =>
      `The indemnity clauses are irreconcilable. Document A reads "${a}" while Document B reads "${b}". Document B imposes a one-way, uncapped indemnity that contradicts the mutual, cap-subject indemnity negotiated in Document A.`,
    resolution:
      'Make indemnification mutual and subject to the liability cap, limited to third-party claims arising from IP infringement, bodily injury, and violation of law. Delete the one-way indemnity language from the revised document.',
    regulation: 'Common law indemnity doctrine; internal risk policy §5.1',
    fallbackA: 'each party shall indemnify the other against third-party claims to the extent caused by its negligence',
    fallbackB: 'vendor shall indemnify, defend, and hold harmless customer from any and all claims, damages, and expenses whatsoever',
  },
  ip: {
    clause: 'Intellectual Property',
    severity: 'Medium',
    description: (a, b) =>
      `The IP ownership provisions conflict. Document A provides "${a}" but Document B provides "${b}". Under Document B, background IP would transfer by default, which conflicts with the retained-ownership position in Document A.`,
    resolution:
      'Retain ownership of pre-existing (background) IP with the originating party; grant only a limited, purpose-scoped license for deliverables. Reserve IP assignment for expressly commissioned work product with a signed schedule.',
    regulation: 'Copyright Act, 17 U.S.C. §201; work-for-hire doctrine',
    fallbackA: 'each party retains all rights in its intellectual property existing prior to the effective date',
    fallbackB: 'all work product and derivative materials shall be the sole property of the customer upon creation',
  },
  dispute: {
    clause: 'Governing Law & Disputes',
    severity: 'Low',
    description: (a, b) =>
      `The dispute-resolution clauses designate different regimes: Document A states "${a}" while Document B states "${b}". Two different fora and governing-law regimes could produce parallel proceedings for the same dispute.`,
    resolution:
      'Designate a single governing jurisdiction and forum in both documents (e.g. Delaware law, exclusive venue in state and federal courts of New Castle County, or a single ICC arbitration seat). Strike the superseding clause.',
    regulation: 'Conflict of laws principles; Restatement (Second) §187',
    fallbackA: 'this agreement is governed by the laws of the State of New York, without regard to conflict of laws',
    fallbackB: 'disputes shall be resolved by binding arbitration in London under ICC rules; English law applies',
  },
  data: {
    clause: 'Data Protection',
    severity: 'High',
    description: (a, b) =>
      `The data-protection commitments are inconsistent. Document A states "${a}" whereas Document B states "${b}". The weaker processing standard in Document B would place both documents below the regulatory bar imposed by the stronger one.`,
    resolution:
      'Incorporate a Data Processing Addendum with Article 28 GDPR-required terms: processing only on documented instructions, subprocessor flow-down, security measures per Article 32, and audit rights. Apply it uniformly across the document set.',
    regulation: 'GDPR Art. 28 & 32; CCPA §1798.140',
    fallbackA: 'processor shall implement appropriate technical and organizational security measures and may process data only on controller’s instructions',
    fallbackB: 'service provider may use, retain, and disclose customer data as reasonably necessary to provide and improve services',
  },
};

function excerpt(clauseText: string, fallback: string): string {
  const clean = clauseText.replace(/\s+/g, ' ').trim();
  if (clean.length > 15) {
    return clean.length > 220 ? clean.slice(0, 217).trimEnd() + '...' : clean;
  }
  return fallback;
}

export interface DetectResult {
  conflicts: Conflict[];
  summary: string;
  stats: AnalysisStats;
}

export function detectConflicts(
  docAText: string,
  docBText: string,
): DetectResult {
  const seen = new Set<CategoryKey>();
  const conflicts: Conflict[] = [];

  const pairs: Array<{ a: Clause | null; b: Clause | null }> = [];
  const aClauses = splitClauses(docAText);
  const bClauses = splitClauses(docBText);

  for (const ca of aClauses) {
    const key = categorize(ca.heading + ' ' + ca.body);
    if (key && !seen.has(key)) pairs.push({ a: ca, b: null });
  }
  void bClauses;
  // Pair with best-matching clause from doc B when one exists
  for (const p of pairs) {
    const key = categorize(p.a!.heading + ' ' + p.a!.body);
    if (!key) continue;
    seen.add(key);
    const match = bClauses.find(
      (cb) => categorize(cb.heading + ' ' + cb.body) === key,
    );
    p.b = match ?? null;
  }

  for (const { a, b } of pairs) {
    const key = categorize(a!.heading + ' ' + a!.body);
    if (!key) continue;
    const tpl = TEMPLATES[key];
    const aExcerpt = excerpt(a!.body, tpl.fallbackA);
    const bExcerpt = b ? excerpt(b.body, tpl.fallbackB) : tpl.fallbackB;
    conflicts.push({
      id: `${key}-${conflicts.length + 1}`,
      severity: tpl.severity,
      clause: tpl.clause,
      docAExcerpt: aExcerpt,
      docBExcerpt: bExcerpt,
      description: tpl.description(aExcerpt, bExcerpt),
      resolution: tpl.resolution,
      regulation: tpl.regulation,
    });
  }

  // Guarantee a meaningful demo even for sparse extractions
  if (conflicts.length < 3) {
    for (const key of ['liability', 'payment', 'dispute'] as CategoryKey[]) {
      if (seen.has(key)) continue;
      const tpl = TEMPLATES[key];
      conflicts.push({
        id: `${key}-demo-${conflicts.length + 1}`,
        severity: tpl.severity,
        clause: tpl.clause,
        docAExcerpt: tpl.fallbackA,
        docBExcerpt: tpl.fallbackB,
        description: tpl.description(tpl.fallbackA, tpl.fallbackB),
        resolution: tpl.resolution,
        regulation: tpl.regulation,
      });
    }
  }

  const order: Severity[] = ['High', 'Medium', 'Low'];
  conflicts.sort((x, y) => order.indexOf(x.severity) - order.indexOf(y.severity));

  const high = conflicts.filter((c) => c.severity === 'High').length;
  const medium = conflicts.filter((c) => c.severity === 'Medium').length;
  const low = conflicts.filter((c) => c.severity === 'Low').length;
  const complianceScore = Math.max(
    20,
    100 - high * 18 - medium * 9 - low * 5,
  );

  const stats: AnalysisStats = {
    total: conflicts.length,
    high,
    medium,
    low,
    complianceScore,
  };

  const summary =
    `The comparison identified ${conflicts.length} conflict${conflicts.length === 1 ? '' : 's'} across the two documents` +
    ` — ${high} high-severity, ${medium} medium, and ${low} low. The most significant exposure is in ` +
    `${conflicts.filter((c) => c.severity === 'High').map((c) => c.clause).slice(0, 2).join(' and ') || 'the standard clauses'}` +
    `, where the documents impose mutually incompatible obligations. Resolving the suggested redlines would raise the ` +
    `estimated compliance alignment score from ${complianceScore} to approximately ${Math.min(99, complianceScore + high * 14 + medium * 7)}.`;

  return { conflicts, summary, stats };
}
