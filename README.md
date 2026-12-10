# E-STUDYING

AI-powered syllabus-to-examination preparation platform built with Next.js, Supabase and OpenAI.

## Implemented in this starter
- Student signup/login and learner profile.
- PDF text extraction and syllabus-topic analysis using the OpenAI API.
- Editable topic names and study-time estimates before saving.
- AI timetable generation from confirmed topics.
- Grade-aware AI tutor with syllabus context.
- Weekly test generation and AI marking with feedback.
- Supabase persistence for profiles, syllabuses, topics, sessions and test reports.
- Responsive dashboard and mobile-friendly layouts.

## Requirements
- Node.js 20+
- Supabase project
- OpenAI API key with access to the configured model

## Run locally
1. Unzip this project.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key, service role key (reserved for future admin jobs) and OpenAI API key.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. In Supabase Authentication settings, enable email/password sign-in. For quick local testing, configure email confirmation according to your needs.
6. Run `npm run dev` and open http://localhost:3000.

## Deploy
- Push the project to a private GitHub repository.
- Import it into Vercel.
- Add the same environment variables in Vercel Project Settings.
- Run the SQL schema in the production Supabase project.
- Deploy and test signup, PDF extraction, AI generation and RLS policies.

## Important production work before inviting children
This is a functional MVP foundation, not a completed audited production service. Before public launch:
- Add parent/teacher invitation and consent workflows; role-based reporting access is not yet implemented.
- Add secure private PDF object storage and signed download links. Current MVP extracts PDF text in-memory and stores extracted text/analysis, not the original file.
- Add server-side rate limiting, AI usage quotas, abuse monitoring, request-size limits at the hosting layer, and cost controls.
- Add OCR for scanned PDFs; current parser requires selectable text.
- Add a trusted marking rubric and human review for high-stakes written assessments; AI grading can make mistakes.
- Add timetable editing, rescheduling controls, reminders, streak calculations, progress charts and mock-exam timer.
- Add data retention/deletion, parental consent, privacy notice, age-appropriate safeguards and security review.
- Ensure syllabus analysis is checked by the student/teacher; AI extraction may miss tables, images or ambiguous text.
- Add tests, logging, backups and monitoring.

## API routes
- `POST /api/syllabus/analyse` multipart PDF + optional subject
- `POST /api/timetable/generate` JSON `{topics, profile, exam_date, study_hours}`
- `POST /api/tutor` JSON `{level, topic, question, syllabus_context}`
- `POST /api/tests/generate` JSON `{level, topics, studied}`
- `POST /api/tests/grade` JSON `{questions, answers}`

## Notes
The AI is instructed to use only uploaded syllabus content when extracting topics and when constructing syllabus-based study plans. Topic evidence excerpts are returned for review. Generated assessments use only confirmed topic records.
