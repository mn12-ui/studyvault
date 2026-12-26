export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });

  const { subject, code, year, unit, subtopic, difficulty, count, paper } = req.body || {};
  const prompt = `Generate ${count} original Cambridge IGCSE ${subject} (${code}) exam-style questions for ${year}, ${unit} - ${subtopic}, Paper ${paper}, ${difficulty}. Return JSON array: [{"marks":2,"text":"...","scheme":"..."}]`;

  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    }
  );
  const data = await r.json();
  if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || "API error" });

  const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]")
    .replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
  return res.status(200).json({ questions: JSON.parse(raw) });
}
