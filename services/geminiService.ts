import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TextOverlay, TextType, Variation } from "../types";

const parseApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

export const generateVariations = async (
  overlays: TextOverlay[]
): Promise<Variation[]> => {
  const apiKey = parseApiKey();
  if (!apiKey) {
    throw new Error("API Key not found in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const hookText = overlays.find((o) => o.type === TextType.HOOK)?.text || "";
  const ctaText = overlays.find((o) => o.type === TextType.CTA)?.text || "";
  const bodyTexts = overlays
    .filter((o) => o.type === TextType.BODY)
    .map((o) => ({ id: o.id, text: o.text }));

  // We need a map of IDs to ensure the model returns mapped content
  const overlayMap = overlays.map((o) => ({
    id: o.id,
    type: o.type,
    originalText: o.text,
  }));

  const systemPrompt = `
    You are a viral video expert. 
    You will receive a list of text segments from a video (Hook, Body, CTA).
    Your goal is to generate 5 distinct variations of this script, applying specific viral angles (e.g., Fear, Greed, Curiosity, Humor, Urgency).
    
    The output must strictly map the NEW text to the ORIGINAL ID provided.
    Keep the text length similar to the original to ensure it fits on screen.
  `;

  const userPrompt = `
    Original Script Structure:
    ${JSON.stringify(overlayMap, null, 2)}

    Generate 5 variations.
  `;

  const responseSchema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        angle: { type: Type.STRING },
        content: {
          type: Type.OBJECT,
          description: "Map of original overlay ID to the new text variation",
          // Since keys are dynamic IDs, we can't strictly type properties here in OpenAPI schema easily for dynamic keys
          // So we treat it as an object where keys are strings (IDs) and values are strings (New Text)
          // However, for strict schema validation, Gemini prefers explicit properties.
          // To work around this for dynamic keys, we will ask for an array of replacements instead.
        },
        replacements: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    originalId: { type: Type.STRING },
                    newText: { type: Type.STRING }
                },
                required: ["originalId", "newText"]
            }
        }
      },
      required: ["id", "title", "angle", "replacements"],
    },
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });

  const rawVariations = JSON.parse(response.text || "[]");

  // Transform back to our internal Variation type
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rawVariations.map((v: any) => {
    const contentMap: { [key: string]: string } = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    v.replacements.forEach((r: any) => {
        contentMap[r.originalId] = r.newText;
    });

    return {
      id: v.id || Math.random().toString(36).substr(2, 9),
      title: v.title,
      angle: v.angle,
      content: contentMap,
    };
  });
};
