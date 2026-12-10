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

    const { questions, answers } = await req.json();

    if (
      !Array.isArray(questions) ||
      !Array.isArray(answers) ||
      questions.length !== answers.length ||
      questions.length > 30
    ) {
      return NextResponse.json(
        { error: "Invalid test submission." },
        { status: 400 }
      );
    }

    const prompt = `
You are a careful, encouraging school examiner.

Grade fairly using the supplied official answer keys and marking guides.

Rules:
- Do not award credit for unrelated answers.
- Accept correct answers expressed in different words.
- Explain mistakes and provide corrections.
- Award partial marks when justified by the marking guide.
- Be encouraging and age-appropriate.

Assessment:
${JSON.stringify(
  questions.map((q: any, i: number) => ({
    ...q,
    student_answer: answers[i],
  }))
)}

Return valid JSON only in this format:

{
  "score": 0,
  "max_score": 0,
  "report": "Detailed feedback with per-question marks, corrections, explanations, weak topics and revision actions."
}
`;

    const aiText = await askGemini(prompt);
    const data = JSON.parse(aiText);

    if (
      typeof data.score !== "number" ||
      typeof data.max_score !== "number" ||
      typeof data.report !== "string"
    ) {
      throw new Error("Gemini returned an invalid marking report.");
    }

    return NextResponse.json(data);

  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Marking failed.",
      },
      { status: 500 }
    );
  }
}