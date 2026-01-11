import { GoogleGenerativeAI } from "@google/generative-ai";
import { IntelligenceResponse, Source } from "../types";

// Initialize Gemini Client
// Using Vite's environment variable pattern
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || "");

const SEARCH_MODEL = 'gemini-1.5-pro';
const FAST_MODEL = 'gemini-1.5-flash';

/**
 * Fetches general intelligence with search grounding.
 * Returns text and extracted sources.
 */
export const fetchIntelligence = async (query: string): Promise<IntelligenceResponse> => {
  try {
    const model = genAI.getGenerativeModel({
      model: SEARCH_MODEL,
      systemInstruction: "You are a senior defense industry analyst. Provide accurate, up-to-date, and professional intelligence. Always cite your sources implicitly by using the search tool, but do not clutter the text with [1] markers unless necessary for clarity. Focus on facts: contract values, specific weapon systems, and confirmed transfers.",
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: query }] }],
      tools: [{ googleSearchRetrieval: {} } as any],
    });

    const response = await result.response;
    const text = response.text() || "No intelligence available.";

    // Extract sources from grounding metadata
    const sources: Source[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Web Source",
            uri: chunk.web.uri,
          });
        }
      });
    }

    // Deduplicate sources
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return { text, sources: uniqueSources };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      text: "Unable to retrieve intelligence at this time. Please check your API key or network connection.",
      sources: []
    };
  }
};

/**
 * Fetches structured data for dashboards (Contracts, Transfers, etc.)
 * Uses JSON mode with Search Grounding.
 */
export const fetchDashboardData = async <T,>(topic: string, schemaDescription: string): Promise<T | null> => {
  try {
    const model = genAI.getGenerativeModel({
      model: FAST_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const prompt = `
      Perform a google search to find the latest information about: ${topic}.
      Return the data strictly as a JSON object matching this description: ${schemaDescription}.
      Ensure the data is real and from recent news/reports.
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ googleSearchRetrieval: {} } as any],
    });

    const response = await result.response;
    const jsonText = response.text();
    if (!jsonText) return null;

    return JSON.parse(jsonText.replace(/```json\n?|\n?```/g, '').trim()) as T;
  } catch (error) {
    console.error("Gemini Structured Data Error:", error);
    return null;
  }
};
