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

// --- 1. INTERNE FUNKTION: GEMINI ---
async function analyzeWithGeminiInternal(images: GeminiImageInput[], contextInstruction: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");

  const modelId = "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      role: "user",
      parts: [
        { text: `${SYSTEM_PROMPT}\n\n${contextInstruction}` },
        ...images.map(img => ({ inlineData: { data: img.base64, mimeType: img.mimeType } })),
        { text: "Führe die Analyse jetzt durch und antworte im JSON-Format." }
      ]
    }],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          marke: { type: "string" },
          modell_saison: { type: "string" },
          is_authentic: { type: "boolean" },
          authenticity_reason: { type: "string" },
          resell_price_quick: { type: "number" },
          resell_price_max: { type: "number" },
          category: { type: "string" },
          sales_copy: { type: "string" }
        },
        required: ["marke", "modell_saison", "is_authentic", "resell_price_quick", "resell_price_max"]
      }
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (response.status === 503) {
    throw new Error("GEMINI_503"); // Spezieller Error für den Fallback
  }

  if (!response.ok) {
    throw new Error(`Google API Error: ${data.error?.message || "Unknown error"}`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Leere Antwort von Gemini");

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
      throw new Error("Gemini hat kein JSON generiert.");
  }

  return JSON.parse(text.substring(firstBrace, lastBrace + 1));
}

// --- 2. INTERNE FUNKTION: GPT-5.4 MINI FALLBACK ---
async function analyzeWithGPTInternal(images: GeminiImageInput[], contextInstruction: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY missing");

  // OpenAI Vision API erwartet das Format data:image/jpeg;base64,...
  const imageContents = images.map(img => ({
    type: "image_url",
    image_url: { url: `data:${img.mimeType};base64,${img.base64}` }
  }));

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-5.4-mini",
      response_format: { type: "json_object" }, // Zwingt OpenAI auf JSON-Output
      messages: [
        {
          role: "system",
          content: `${SYSTEM_PROMPT}\n\n${contextInstruction}`
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Führe die Analyse jetzt durch und antworte im JSON-Format." },
            ...imageContents
          ]
        }
      ]
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`OpenAI API Error: ${data.error?.message || "Unknown error"}`);
  }

  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Leere Antwort von GPT-5.4 mini");

  return JSON.parse(text);
}

// --- 3. HAUPTFUNKTION (ROUTING) ---
export async function analyzeFashionImages(
  images: GeminiImageInput[],
  queryType: "BUYER" | "SELLER",
  price?: number,
  description?: string
) {
  const contextInstruction = queryType === "BUYER"
    ? `HINTERGRUND (KÄUFER-MODUS): Der User möchte dieses Teil kaufen. Angegebener Preis: ${price ? price + "€" : "Unbekannt"}. Beschreibung: "${description || "Keine"}". FOKUS: Scam-Gefahr prüfen.`
    : `HINTERGRUND (VERKÄUFER-MODUS): Der User besitzt dieses Teil und möchte es verkaufen. Beschreibung: "${description || "Keine"}". FOKUS: Maximiere den Profit und gib eine präzise Preiseinschätzung.`;

  try {
    // Versuch 1: Gemini
    console.log("Starte Scan mit Gemini 2.5 Flash...");
    const rawData = await analyzeWithGeminiInternal(images, contextInstruction);
    return normalizeAnalysis(rawData);
  } catch (error: any) {
    // Wenn Gemini 503 wirft oder komplett crashed
    console.warn(`Gemini fehlgeschlagen (${error.message}). Wechsle zu GPT-5.4 mini...`);
    
    // Versuch 2: Das GPT-5.4 mini Rettungsboot
    try {
      const rawDataGPT = await analyzeWithGPTInternal(images, contextInstruction);
      console.log("Scan mit GPT-5.4 mini erfolgreich!");
      return normalizeAnalysis(rawDataGPT);
    } catch (gptError: any) {
      console.error("Beide KIs sind fehlgeschlagen:", gptError);
      throw new Error("Server-Überlastung: Beide KI-Modelle sind aktuell nicht erreichbar.");
    }
  }
}