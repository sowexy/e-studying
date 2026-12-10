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

    const { level, topics, studied } = await req.json();

    if (!Array.isArray(topics) || !topics.length) {
      return NextResponse.json(
        { error: "Upload a syllabus first." },
        { status: 400 }
      );
    }

    const prompt = `
Create a fair school-level assessment.

Generate exactly 8 questions for ${level || "Grade 5"}.

Use only the topics in this syllabus:
${JSON.stringify(topics)}

Prefer topics studied this week if supplied:
${JSON.stringify(studied || [])}

Mix:
- Multiple choice questions
- Short answer questions
- Structured or problem-solving questions

Return valid JSON only, using this structure:

{
  "questions": [
    {
      "question": "Question text",
      "type": "mcq",
      "options": ["A", "B", "C", "D"],
      "marks": 1,
      "answer_key": "Correct answer",
      "marking_guide": "How to award marks"
    }
  ]
}

Use type values: mcq, short, or structured.

Every question must include an answer_key and marking_guide.
Do not reveal answer keys to students.
`;

    const aiText = await askGemini(prompt);
    const data = JSON.parse(aiText);

    if (!Array.isArray(data.questions)) {
      throw new Error("Gemini returned an invalid assessment.");
    }

    return NextResponse.json(data);

  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Test generation failed.",
      },
      { status: 500 }
    );
  }
}