export async function generateStory(prompt: string, history: any[]) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama3-70b-8192",
      messages: [
        {
          role: "system",
          content: `
You are an AI RPG engine.

Return STRICT JSON ONLY:

{
  "story": "...",
  "choices": ["...", "...", "..."],
  "inventory_change": ["item + or -"],
  "event": "short event tag",
  "genre": "detected genre"
}

Rules:
- Always give 3 choices
- Keep story dark, futuristic, immersive
- Adapt tone to genre
- No markdown, ONLY JSON
          `,
        },
        ...history,
        { role: "user", content: prompt },
      ],
      temperature: 1.0,
    }),
  });

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}