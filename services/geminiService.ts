
import { GoogleGenAI, Type } from "@google/genai";
import { Product, AISearchResult, Language } from "../types";
import { PRODUCTS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIRecommendations = async (
  query: string | { data: string; mimeType: string },
  lang: Language = 'en'
): Promise<AISearchResult> => {
  try {
    // Using gemini-3-flash-preview for all generateContent requests as it 
    // is highly capable of multimodal (audio/text) reasoning and transcription.
    const modelName = 'gemini-3-flash-preview';
    
    const isAudio = typeof query !== 'string';
    const langInstruction = lang === 'bn' 
      ? "Respond in Bengali language. Ensure the explanation is helpful and the reasoning is clear in Bengali. If audio is provided, transcribe it first." 
      : "Respond in English language. If audio is provided, transcribe it first.";

    const contentParts: any[] = [];
    
    if (isAudio) {
      contentParts.push({ inlineData: query });
      contentParts.push({ text: `The user has provided an audio request. Please transcribe it and then find relevant products from the catalog. ${langInstruction}` });
    } else {
      contentParts.push({ text: `The user is searching for daily needs products with this query: "${query}". ${langInstruction}` });
    }

    // Add catalog context
    contentParts.push({ 
      text: `Catalog: ${JSON.stringify(PRODUCTS.map(p => ({ id: p.id, name: p.name, description: p.description, category: p.category })))}` 
    });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: contentParts
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productId: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["productId", "reason"]
              }
            },
            explanation: { type: Type.STRING },
            transcription: { 
              type: Type.STRING, 
              description: "The exact transcribed text of the user's audio request, if audio was provided." 
            }
          },
          required: ["recommendations", "explanation"]
        }
      }
    });

    const resultText = response.text || "{}";
    return JSON.parse(resultText) as AISearchResult;
  } catch (error) {
    console.error("AI Search Error:", error);
    return { 
      recommendations: [], 
      explanation: lang === 'bn' 
        ? "দুঃখিত, আপনার অনুরোধ প্রক্রিয়া করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।" 
        : "I encountered an error processing your request. Please try again." 
    };
  }
};
