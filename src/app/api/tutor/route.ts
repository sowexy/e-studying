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
        { error: "Sign in required." },
        { status: 401 }
      );
    }

    const { level, topic, question, syllabus_context } =
      await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Please enter your question." },
        { status: 400 }
      );
    }

    const prompt = `
You are a patient, encouraging tutor for ${level || "a student"}.

Teach using age-appropriate, simple language.

Provide these when useful:
- A structured lesson
- Short notes
- Definitions
- Clear examples
- A worked example
- Three practice questions

Answer the learner's exact question.

If syllabus context is supplied, stay within it.
Do not claim unsupported topics are examinable.

If the learner is confused, try a different analogy
or explanation.

Encourage understanding, not copying.

Topic: ${topic || "General learning"}

Syllabus context:
${JSON.stringify(syllabus_context || "No matching syllabus topic found")}

Learner's question:
${question}
`;

    const answer = await askGemini(prompt, false);

    return NextResponse.json({
      answer: answer || "I couldn't prepare an explanation.",
    });

  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Tutor unavailable.",
      },
      { status: 500 }
    );
  }
}