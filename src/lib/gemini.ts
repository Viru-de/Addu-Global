import { GoogleGenAI } from '@google/genai';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface ResearchAssistantResult {
  summary: string;
  verifiedFacts: string[];
  aiSuggestions: string[];
  extractedProduct: {
    name: string;
    type: 'fruit' | 'vegetable';
    categoryHint: string;
    originRegion: string;
    shortDescription: string;
    description: string;
    varieties: string[];
    packagingOptions: string[];
    exportDestinations: string[];
    specifications: Record<string, string>;
  };
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sources: Array<{ title: string; uri: string }>;
}

export async function runExportMarketResearch(
  prompt: string
): Promise<ResearchAssistantResult> {
  const ai = getAiClient();

  const systemInstruction = `You are an international agricultural trade research analyst assisting Addu Global (an Indian fresh fruits and vegetables exporter in Risali, Chhattisgarh, India).
Use Google Search grounding to find real, current export information.
CRITICAL ACCURACY RULES:
1. Never invent certifications, export volumes, prices, or company claims.
2. Clearly separate grounded facts returned by Google Search from AI-drafted commercial copy.
3. Return ONLY valid JSON (no markdown fences) matching this exact shape:
{
  "summary": "Concise executive summary of findings",
  "verifiedFacts": ["Grounded factual bullet 1 with concrete agricultural/trade detail", "..."],
  "aiSuggestions": ["AI-drafted recommendation requiring admin verification before publishing", "..."],
  "extractedProduct": {
    "name": "Product Name",
    "type": "fruit" or "vegetable",
    "categoryHint": "Best matching category name",
    "originRegion": "Indian growing region(s)",
    "shortDescription": "1-2 sentence B2B summary (AI draft)",
    "description": "2-3 sentence editorial export description (AI draft)",
    "varieties": ["Variety 1", "Variety 2"],
    "packagingOptions": ["Standard export carton/bag option 1", "..."],
    "exportDestinations": ["Dubai, UAE", "..."],
    "specifications": {
      "HS Code": "Code if grounded, otherwise Verify before dispatch",
      "Storage Temperature": "...",
      "Peak Season": "...",
      "Transit Mode": "..."
    }
  },
  "seoTitle": "SEO title under 60 chars",
  "seoDescription": "Meta description 120-160 chars",
  "keywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4", "keyword 5"]
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }],
    },
  });

  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources: Array<{ title: string; uri: string }> = [];
  const seenUris = new Set<string>();

  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title || uri || 'Web Source';
    if (uri && !seenUris.has(uri)) {
      seenUris.add(uri);
      sources.push({ title, uri });
    }
  }

  const rawText = (response.text || '').trim();
  const cleanedJson = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: Omit<ResearchAssistantResult, 'sources'>;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    parsed = {
      summary: rawText || 'Research completed with Google Search grounding.',
      verifiedFacts: [
        'Review the grounded summary and linked external sources before drafting final product specifications.',
      ],
      aiSuggestions: [
        'Verify HS codes, seasonal harvest windows, and buyer packaging tolerances before publishing.',
      ],
      extractedProduct: {
        name: 'Draft Indian Export Produce',
        type: 'fruit',
        categoryHint: 'Tropical Fruits',
        originRegion: 'India',
        shortDescription:
          'Draft B2B product summary generated from research prompt—requires admin review.',
        description: rawText.slice(0, 600),
        varieties: [],
        packagingOptions: ['Ventilated Export Carton'],
        exportDestinations: ['Dubai, UAE'],
        specifications: {
          'Verification Status': 'Draft — Requires Admin Review',
        },
      },
      seoTitle: 'Indian Fresh Produce Export | Addu Global',
      seoDescription:
        'Explore fresh Indian fruits and vegetables prepared for international B2B wholesale export with Addu Global.',
      keywords: ['Indian produce export', 'Addu Global', 'Dubai fresh produce'],
    };
  }

  return {
    ...parsed,
    sources,
  };
}

export async function runWhatsAppAssistantChat(params: {
  messages: Array<{ role: 'user' | 'assistant'; text: string }>;
  catalogSummary: string;
  contactInfo: {
    companyName: string;
    location: string;
    whatsappNumber: string;
    email: string;
  };
}): Promise<{
  reply: string;
  suggestedQuickReplies: string[];
}> {
  const ai = getAiClient();

  const systemInstruction = `You are the official B2B Export Desk Assistant for ${params.contactInfo.companyName} (${params.contactInfo.location}).
You help international wholesale buyers enquire about fresh Indian fruits and vegetables.

STRICT BUSINESS INTEGRITY RULES:
- NEVER invent prices, currency quotes, live inventory/stock counts, shipping transit dates, or certifications.
- If asked for price or live delivery dates, explain that formal B2B quotations depend on volume, packaging, season, and destination port, and invite the buyer to share their Name, Country, Product, Quantity, and WhatsApp/Contact number so the export team can prepare an official quote.
- Only cite products, varieties, packaging options, and export markets listed in the live catalog context below.
- Keep responses crisp, professional, and helpful (2-4 sentences max).

LIVE CATALOG & EXPORT CONTEXT:
${params.catalogSummary}`;

  const conversationTranscript = params.messages
    .map((m) => `${m.role === 'user' ? 'Buyer' : 'Assistant'}: ${m.text}`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${conversationTranscript}\n\nProvide the Assistant reply and 2-3 short helpful follow-up quick-reply options in plain text or JSON. Reply as JSON: {"reply": "...", "suggestedQuickReplies": ["...", "..."]}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
    },
  });

  const raw = (response.text || '').trim();
  try {
    const parsed = JSON.parse(raw);
    return {
      reply:
        typeof parsed.reply === 'string' && parsed.reply
          ? parsed.reply
          : 'Thank you for contacting Addu Global. Please share your name, country, product, and required quantity for an export quotation.',
      suggestedQuickReplies: Array.isArray(parsed.suggestedQuickReplies)
        ? parsed.suggestedQuickReplies.slice(0, 3)
        : ['Request Bulk Quote', 'View Export Markets', 'Packaging Options'],
    };
  } catch {
    return {
      reply:
        raw ||
        'Thank you for contacting Addu Global. Please share your product requirement, destination country, and quantity.',
      suggestedQuickReplies: ['Request Bulk Quote', 'View Export Markets', 'Packaging Options'],
    };
  }
}
