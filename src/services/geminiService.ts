/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ScanResult {
  item: string;
  bin: "BLUE" | "YELLOW" | "BROWN" | "GREEN";
  confidence: number;
  tip: string;
  reasoning: string;
}

export async function analyzeWasteImage(base64Image: string): Promise<ScanResult> {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Analyze this image of a waste item. 
    Categorize it into one of these 4 bins based on these rules:
    - BLUE: Paper & Cardboard (clean).
    - YELLOW: Mixed Recycling (rinsed plastic/glass bottles, cans, takeaway containers).
    - BROWN: Dry Waste (soft plastics, coffee cups, paper towels, drink cartons/Tetra Paks).
    - GREEN: Food Waste (scraps, coffee grounds).
    
    Return a JSON object with:
    - item: Name of the object.
    - bin: One of "BLUE", "YELLOW", "BROWN", "GREEN".
    - confidence: 0-1 score.
    - tip: A specific disposal tip (e.g., "Rinse first", "Remove lid").
    - reasoning: Why it belongs in that bin.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(",")[1] || base64Image,
          },
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          bin: { type: Type.STRING, enum: ["BLUE", "YELLOW", "BROWN", "GREEN"] },
          confidence: { type: Type.NUMBER },
          tip: { type: Type.STRING },
          reasoning: { type: Type.STRING },
        },
        required: ["item", "bin", "confidence", "tip", "reasoning"],
      },
    },
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as ScanResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Could not analyze image. Please try again.");
  }
}
