import { GoogleGenAI, Type, Schema } from "@google/genai";
import { VocabularyData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const sentenceSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    english: { type: Type.STRING },
    thai: { type: Type.STRING },
  },
};

const vocabularySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    word: {
      type: Type.STRING,
      description: "English word.",
    },
    phonetic: {
      type: Type.STRING,
      description: "IPA.",
    },
    partOfSpeech: {
      type: Type.STRING,
      description: "POS.",
    },
    thaiTranslation: {
      type: Type.STRING,
      description: "Thai.",
    },
    definition: {
      type: Type.STRING,
      description: "Max 4 words def.",
    },
    tenses: {
      type: Type.OBJECT,
      properties: {
        past: { type: Type.OBJECT, properties: sentenceSchema.properties },
        present: { type: Type.OBJECT, properties: sentenceSchema.properties },
        future: { type: Type.OBJECT, properties: sentenceSchema.properties },
      },
      required: ["past", "present", "future"],
      description: "3 very short sentences (max 5 words) in Past, Present, Future.",
    },
  },
  required: ["word", "phonetic", "thaiTranslation", "tenses", "definition", "partOfSpeech"],
};

export const analyzeImage = async (base64Image: string): Promise<VocabularyData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Identify object. JSON output. Word, IPA, Thai. Def max 4 words. 3 sentences (Past/Present/Future) max 5 words each. Simple A1.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: vocabularySchema,
        temperature: 0.4,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as VocabularyData;
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};