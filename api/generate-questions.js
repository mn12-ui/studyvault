export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });

  const { subject = "Mathematics (0580)", year = "2026", unit = "", subtopic = "", paper = "Paper 2", difficulty = "Medium", count = 5 } = req.body || {};

  const prompt = `Create ${count} original Cambridge IGCSE questions for ${subject} (${paper}, ${year}). Unit: ${unit}. Subtopic: ${subtopic}. Difficulty: ${difficulty}.
Return JSON only: {"questions":[{"number":1,"type":"mcq","marks":1,"command":"Calculate","question":"...","options":["A ...","B ...","C ...","D ..."],"sample_answer":"full worked solution","mark_scheme":["M1 ...","A1 ..."],"distractors":["why wrong options trap students"],"svg":"<svg viewBox='0 0 300 140'>...</svg>"}]}.
Rules: Never write '1 mark for correct answer'. Use $...$ math. Only include svg if a clean diagram helps, else "".`;

  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.45 },
    }),
  });

  const data = await r.json();
  if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || "Gemini error" });
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return res.status(200).json(JSON.parse(text));
}
