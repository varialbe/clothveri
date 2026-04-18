export type GeminiImageInput = {
  base64: string;
  mimeType: string;
};

export type GeminiAnalysis = {
  marke: string;
  modell_saison: string;
  is_authentic: boolean;
  authenticity_reason: string;
  resell_price_quick: number;
  resell_price_max: number;
  category: string;
  sales_copy: string;
};

const SYSTEM_PROMPT = `Du bist ein Mode-Experte für Vintage-Reselling und Authentifizierung.
Analysiere das Kleidungsstück und antworte NUR mit einem validen JSON-Objekt.
Keys: marke, modell_saison, is_authentic (boolean), authenticity_reason, resell_price_quick (number), resell_price_max (number), category, sales_copy.`;

function normalizeAnalysis(input: any): GeminiAnalysis {
  return {
    marke: String(input.marke ?? "Unbekannt"),
    modell_saison: String(input.modell_saison ?? "Unbekannt"),
    is_authentic: Boolean(input.is_authentic),
    authenticity_reason: String(input.authenticity_reason ?? "Keine Begründung."),
    resell_price_quick: Number(input.resell_price_quick) || 0,
    resell_price_max: Number(input.resell_price_max) || 0,
    category: String(input.category ?? "Mode"),
    sales_copy: String(input.sales_copy ?? "")
  };
}

export async function analyzeFashionImages(images: GeminiImageInput[]) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");

  // UPDATE 2026: Neuer Endpunkt v1beta und neues Modell gemini-3-flash-preview
  const modelId = "gemini-3-flash-preview";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: SYSTEM_PROMPT },
          ...images.map(img => ({
            inlineData: {
              data: img.base64,
              mimeType: img.mimeType
            }
          })),
          { text: "Analysiere dieses Item jetzt." }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      // Gemini 3 Feature: Wir setzen Thinking auf high für maximale Präzision bei der Echtheitsprüfung
      thinkingConfig: {
        thinkingLevel: "high"
      }
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("GEMINI 3 API ERROR:", JSON.stringify(data, null, 2));
    throw new Error(`Google API Error: ${data.error?.message || "Unknown error"}`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Leere Antwort von Gemini 3");

  // Säuberung falls doch Markdown kommt
  const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();

  try {
    return normalizeAnalysis(JSON.parse(cleanText));
  } catch (e) {
    console.error("Parse Error:", text);
    throw new Error("Ungültiges JSON von Gemini 3");
  }
}