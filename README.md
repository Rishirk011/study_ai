# StudyAI — Exam & Interview Study Assistant

Turn a syllabus topic into an answer for **exams** or **interviews**, tuned to the student's level.

| Level   | Exam mode (Short / Long)               | Interview mode                                  |
|---------|----------------------------------------|-------------------------------------------------|
| Weak    | Simple English, example, memory tip    | 30-sec answer, basic Q&A, common mistakes       |
| Average | Standard university structure          | 60-sec answer, code, likely Q&A                 |
| Good    | In-depth, edge cases, extra-marks tips | Trade-offs, scenario, hard follow-up questions  |

Also: syllabus upload with topic tagging, notes PDF as a source, optional web references,
copy button, history, and answer caching in the browser.

## Setup

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Create `server/.env` (see `server/.env.example`) with a `GROQ_API_KEY` or `OPENAI_API_KEY`.

```bash
npm run dev                  # development: http://localhost:5173
npm run build && npm start   # single server: http://localhost:5000
```

## Notes

- Each tab is generated only when you open it. Groq's free tier has a tokens-per-minute
  limit, so opening many long answers quickly can show a "wait and retry" message.
- Uploaded notes are held in server memory. Upload again after a server restart.
- Scanned (image-only) PDFs are not supported.
- Web references are best effort. If a page cannot be fetched, the answer comes from AI.

### Optional Supabase history

```sql
create table study_history (
  id uuid default gen_random_uuid() primary key,
  topic text not null,
  tag text default 'both',
  sources_used text[] default '{}',
  created_at timestamptz default now()
);
```
