# Project memory

## Product intent & audience

- LexForge – AI Legal & Regulatory Conflict Resolver: upload two legal documents (PDF/DOCX/TXT), compare them, detect conflicts, and export reports.
- Audience: legal/compliance professionals needing fast cross-document conflict review.
- Built as a complete, polished working frontend; AI services aren't configured, so analysis uses a built-in rule-based engine with realistic demo findings.

## Brand personality & voice

- Professional, trustworthy, modern; blue-and-white palette conveys legal authority.
- Copy should sound expert and precise, not casual or playful.

## Visual design & UX direction

- Landing page: hero, feature grid, how-it-works steps, pricing, footer; all CTAs route to dashboard.
- Dashboard: stat cards, drag-and-drop upload panel, named analysis field, animated multi-stage "AI analysis" progress view.
- Report view: compliance alignment score, summary banner, expandable conflict cards; downloads for PDF, Markdown, JSON.
- History sidebar: searchable past analyses with severity badges; delete with confirmation dialog.
- Conflicts graded High/Medium/Low with severity badges; each shows side-by-side excerpts, explanation, suggested resolution, relevant regulation.
- Conflict areas covered: liability, termination, payment, confidentiality, indemnification, IP, governing law, data protection.
- All pages responsive; buttons functional.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react icons; `@/` path alias for imports (per `.bolt/prompt`).
- Supabase used for persistence; startup code degrades gracefully — if connection details are missing (e.g., preview env), history is kept in-memory for the session and marked as demo behavior; app must never blank-screen/crash.
- Client-side text extraction for PDF/DOCX/TXT uploads.
- No extra UI/icon packages unless necessary (per `.bolt/prompt`).
- Supabase table and security policies already created.

## Open questions & assumptions

- No live AI service configured; when one is added, replace the rule-based engine's demo findings.
- Confirm Supabase env vars are available in production deployment.
- Pricing tiers on the landing page are placeholder/demo content.