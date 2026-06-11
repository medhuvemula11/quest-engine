import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const apiKey = process.env.GROQ_API_KEY;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          temperature: 1,
          messages: [
            {
              role: "system",
              content: `
You are a cinematic sci-fi RPG engine.

Return ONLY valid JSON:

{
  "story": "short cinematic sci-fi narrative",
  "choices": ["choice 1", "choice 2", "choice 3"],
  "inputHint": "free text action suggestion for player",
  "event": "short event name",
  "genre": "cyberpunk | sci-fi | horror | survival | space"
}

Rules:
- Always 3 choices
- Always include inputHint
- Player can also type free actions based on inputHint
- Keep responses immersive and futuristic
              `,
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    // debug (optional but useful)
    console.log("GROQ RESPONSE:", JSON.stringify(data, null, 2));

    if (data?.error) {
      return NextResponse.json({
        story: "AI ERROR: " + data.error.message,
        choices: ["Retry", "Check API", "Restart"],
        inputHint: "fix system connection",
        event: "error",
        genre: "system",
      });
    }

    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({
        story: "No AI response received.",
        choices: ["Retry", "Restart", "Debug"],
        inputHint: "reconnect system",
        event: "empty",
        genre: "unknown",
      });
    }

    try {
      return NextResponse.json(JSON.parse(content));
    } catch {
      return NextResponse.json({
        story: content,
        choices: ["Retry", "Restart", "Fix format"],
        inputHint: "debug parser",
        event: "parse_error",
        genre: "unknown",
      });
    }
  } catch (err: any) {
    return NextResponse.json({
      story: "Server crash.",
      choices: ["Retry", "Fix server", "Restart"],
      inputHint: "system reboot required",
      event: "crash",
      genre: "error",
      debug: err.message,
    });
  }
}