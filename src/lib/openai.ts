
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function askGemini(
  prompt: string,
  jsonMode = true
): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "Gemini API key is missing. Check your .env.local file."
    );
  }

  const body: {
    model: string;
    input: string;
    store: boolean;
    response_format?: {
      type: string;
      mime_type: string;
    };
  } = {
    model: "gemini-3.5-flash-lite",
    input: prompt,
    store: false,
  };

  if (jsonMode) {
    body.response_format = {
      type: "text",
      mime_type: "application/json",
    };
  }

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": GEMINI_API_KEY,
      },
      body: JSON.stringify(body),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Gemini AI request failed."
    );
  }

  const answer = (result.steps || [])
    .filter((step: any) => step.type === "model_output")
    .flatMap((step: any) => step.content || [])
    .filter((part: any) => part.type === "text")
    .map((part: any) => part.text || "")
    .join("");

  if (!answer) {
    throw new Error("Gemini returned an empty response.");
  }

  return answer;
}
