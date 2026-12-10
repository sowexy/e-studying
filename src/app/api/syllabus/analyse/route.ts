import { NextResponse } from "next/server";
import { askGemini } from "@/lib/openai";
import { createClient } from "@/lib/supabase/server";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";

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

    const fd = await req.formData();
    const file = fd.get("file");
    const subject = String(fd.get("subject") || "");

    if (!(file instanceof File) || file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Please upload a PDF syllabus." },
        { status: 400 }
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF must be smaller than 15 MB." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());

    const pdfjs = await import(
      "pdfjs-dist/legacy/build/pdf.mjs"
    );

    const workerPath = path.join(
      process.cwd(),
      "public",
      "pdf",
      "pdf.worker.mjs"
    );

    pdfjs.GlobalWorkerOptions.workerSrc =
      pathToFileURL(workerPath).href;

    const doc = await pdfjs.getDocument({
      data: bytes,
    }).promise;

    let text = "";

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();

      text +=
        content.items
          .map((item: any) => item.str || "")
          .join(" ") + "\n";
    }

    if (text.trim().length < 100) {
      return NextResponse.json(
        {
          error:
            "This PDF contains too little selectable text. It may be scanned; please upload an OCR-readable PDF.",
        },
        { status: 422 }
      );
    }

    const prompt = `
You are a careful curriculum document analyst.

Extract a syllabus faithfully from the supplied document.

Never invent topics, objectives, chapters or claims.
If information is unclear, state uncertainty in syllabus_notes.
Include a short source_excerpt for each topic.

Return valid JSON containing:
- subject
- syllabus_notes
- topics

Each topic must contain:
- title
- subtopics[]
- objectives[]
- estimated_minutes
- difficulty (easy, medium or hard)
- source_excerpt

Subject hint: ${subject || "Infer from document"}

PDF text:
${text.slice(0, 90000)}
`;

    const aiText = await askGemini(prompt);
    const parsed = JSON.parse(aiText);

    if (!parsed.subject || !Array.isArray(parsed.topics)) {
      throw new Error(
        "Gemini could not identify a structured syllabus. Try a clearer PDF."
      );
    }

    return NextResponse.json({
      ...parsed,
      extracted_text: text,
    });

  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Syllabus analysis failed.",
      },
      { status: 500 }
    );
  }
}