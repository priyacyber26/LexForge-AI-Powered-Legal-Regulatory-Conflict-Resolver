/*
# Create analyses table for LexForge (single-tenant, no auth)

1. New Tables
- `analyses`: stores one AI document-comparison run
  - `id` (uuid, primary key)
  - `title` (text, not null) — human-readable label, e.g. "Master MSA v1 vs v2"
  - `doc_a_name` (text, not null) — file name of the first (baseline) document
  - `doc_b_name` (text, not null) — file name of the second (revised) document
  - `doc_a_chars` (integer, default 0) — extracted character count, doc A
  - `doc_b_chars` (integer, default 0) — extracted character count, doc B
  - `summary` (text, default '') — AI-generated executive summary
  - `conflicts` (jsonb, default '[]') — array of detected conflicts with severity,
    clause excerpts, descriptions, and suggested resolutions
  - `stats` (jsonb, default '{}') — aggregate counts (high/medium/low, compliance score)
  - `created_at` (timestamp)
2. Security
- Enable RLS on `analyses`.
- Grant SELECT, INSERT, DELETE to `anon` + `authenticated` (no-auth single-tenant app).
- Policies allow anon + authenticated full read/insert/delete because this app has
  no sign-in and the analysis history is intentionally shared within the project.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  doc_a_name text NOT NULL,
  doc_b_name text NOT NULL,
  doc_a_chars integer NOT NULL DEFAULT 0,
  doc_b_chars integer NOT NULL DEFAULT 0,
  summary text NOT NULL DEFAULT '',
  conflicts jsonb NOT NULL DEFAULT '[]'::jsonb,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON analyses TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view analyses" ON analyses;
CREATE POLICY "Anyone can view analyses"
ON analyses FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create analyses" ON analyses;
CREATE POLICY "Anyone can create analyses"
ON analyses FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete analyses" ON analyses;
CREATE POLICY "Anyone can delete analyses"
ON analyses FOR DELETE
TO anon, authenticated
USING (true);
