import { NextResponse } from "next/server";
import { askGemini } from "@/lib/openai";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { topics, profile, exam_date, study_hours } =
      await req.json();

    if (!Array.isArray(topics) || !topics.length) {
      return NextResponse.json(
        { error: "No confirmed syllabus topics supplied." },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    const deadline =
      exam_date ||
      new Date(Date.now() + 60 * 86400000)
        .toISOString()
        .slice(0, 10);

    const prompt = `
Create a realistic student study timetable.

Return valid JSON using this structure:

{
  "sessions": [
    {
      "date": "YYYY-MM-DD",
      "start_time": "16:00",
      "duration_minutes": 45,
      "subject": "Subject",
      "topic": "Topic",
      "activity": "What the student should do",
      "session_type": "learn"
    }
  ]
}

Today: ${today}
Exam date: ${deadline}

Learner level: ${profile?.level || "student"}

Available study hours per day: ${study_hours}

Preferred study times:
${profile?.preferred_study_times || "after school"}

Use ONLY these confirmed syllabus topics:
${JSON.stringify(topics)}

Scheduling rules:
1. Cover every topic before the exam.
2. Schedule harder topics more often.
3. Mix learning, practice, revision and tests.
4. Keep each session at or below 60 minutes.
5. Include breaks between sessions.
6. Include a Friday weekly review or test where possible.
7. Never invent subjects or topics.
8. Never schedule sessions after the exam date.
9. Return no more than 90 days of sessions.

Allowed session_type values:
learn, practice, revision, test.
`;

    const aiText = await askGemini(prompt);
    const data = JSON.parse(aiText);

    if (!Array.isArray(data.sessions)) {
      throw new Error("Gemini returned an invalid timetable.");
    }

    return NextResponse.json(data);

  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Timetable generation failed.",
      },
      { status: 500 }
    );
  }
}